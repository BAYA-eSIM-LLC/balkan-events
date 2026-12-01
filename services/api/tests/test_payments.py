from datetime import datetime, timedelta
from types import SimpleNamespace
from unittest.mock import Mock
from uuid import uuid4

import pytest
from httpx import AsyncClient
from sqlalchemy import select

from app.models.event import Event, EventStatus
from app.models.inventory import TicketInventory
from app.models.order import Order, OrderItem, OrderStatus
from app.models.organization import Organization
from app.models.payment import Payment, PaymentStatus
from app.models.reservation import Reservation
from app.models.ticket import Ticket, TicketType
from app.models.user import User
from app.security import hash_password


async def _create_checkout_fixture(db_session):
    unique = uuid4().hex[:12]
    user = User(
        email=f"stripe-buyer-{unique}@test.com",
        password_hash=hash_password("pass123456"),
        full_name="Stripe Buyer",
    )
    db_session.add(user)
    org = Organization(name="Stripe Test Org", slug=f"stripe-test-org-{unique}")
    db_session.add(org)
    await db_session.flush()

    event = Event(
        organization_id=org.id,
        title="Stripe Test Event",
        slug=f"stripe-test-event-{unique}",
        start_at=datetime.utcnow() + timedelta(days=10),
        status=EventStatus.PUBLISHED.value,
        is_published=True,
    )
    db_session.add(event)
    await db_session.flush()

    ticket_type = TicketType(
        event_id=event.id,
        name="Standard",
        price=25,
        currency="EUR",
        quantity_total=5,
        quantity_sold=0,
        quantity_reserved=1,
        is_active=True,
    )
    db_session.add(ticket_type)
    await db_session.flush()

    inventory = TicketInventory(
        ticket_type_id=ticket_type.id,
        available=4,
        reserved=1,
        sold=0,
    )
    order = Order(
        user_id=user.id,
        status=OrderStatus.PENDING.value,
        total_amount=25,
        currency="EUR",
        reserved_until=datetime.utcnow() + timedelta(minutes=60),
    )
    db_session.add_all([inventory, order])
    await db_session.flush()

    item = OrderItem(
        order_id=order.id,
        ticket_type_id=ticket_type.id,
        quantity=1,
        unit_price=25,
    )
    db_session.add(item)
    await db_session.flush()
    reservation = Reservation(
        ticket_type_id=ticket_type.id,
        order_item_id=item.id,
        user_id=user.id,
        quantity=1,
        status="active",
        expires_at=order.reserved_until,
    )
    db_session.add(reservation)
    await db_session.commit()
    return user, order, item, inventory, reservation


async def _auth_headers(client: AsyncClient, user: User):
    login = await client.post(
        "/auth/login",
        json={"email": user.email, "password": "pass123456"},
    )
    assert login.status_code == 200
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


@pytest.mark.asyncio
async def test_checkout_reuses_open_stripe_session(
    client: AsyncClient, db_session, monkeypatch
):
    from app.routers import payments as payments_router

    user, order, _, _, _ = await _create_checkout_fixture(db_session)
    headers = await _auth_headers(client, user)
    monkeypatch.setattr(payments_router.settings, "STRIPE_SECRET_KEY", "sk_test_example")

    created = SimpleNamespace(id="cs_test_existing", url="https://checkout.stripe.test/session")
    create_session = Mock(return_value=created)
    retrieve_session = Mock(return_value=SimpleNamespace(
        id="cs_test_existing",
        status="open",
        url="https://checkout.stripe.test/session",
    ))
    monkeypatch.setattr(payments_router.stripe.checkout.Session, "create", create_session)
    monkeypatch.setattr(payments_router.stripe.checkout.Session, "retrieve", retrieve_session)

    first = await client.post(f"/payments/checkout/{order.id}", headers=headers)
    assert first.status_code == 200
    assert first.json()["session_id"] == "cs_test_existing"
    checkout_args = create_session.call_args.kwargs
    assert checkout_args["expires_at"] >= int(datetime.utcnow().timestamp()) + 30 * 60 + 50

    second = await client.post(f"/payments/checkout/{order.id}", headers=headers)
    assert second.status_code == 200
    assert second.json()["session_id"] == "cs_test_existing"
    assert create_session.call_count == 1
    assert retrieve_session.call_count == 1


@pytest.mark.asyncio
async def test_paid_webhook_issues_tickets_once(
    client: AsyncClient, db_session, monkeypatch
):
    from app.routers import payments as payments_router

    user, order, item, inventory, reservation = await _create_checkout_fixture(db_session)
    monkeypatch.setattr(payments_router.settings, "STRIPE_WEBHOOK_SECRET", "whsec_test_example")

    payment = Payment(
        order_id=order.id,
        provider="stripe",
        provider_id="cs_test_paid",
        amount=25,
        currency="EUR",
        status=PaymentStatus.PENDING,
    )
    db_session.add(payment)
    await db_session.commit()

    stripe_event = {
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "id": "cs_test_paid",
                "mode": "payment",
                "payment_status": "paid",
                "client_reference_id": str(order.id),
                "metadata": {"order_id": str(order.id), "user_id": str(user.id)},
                "amount_total": 2500,
                "currency": "eur",
            }
        },
    }
    monkeypatch.setattr(
        payments_router.stripe.Webhook,
        "construct_event",
        Mock(return_value=stripe_event),
    )

    first = await client.post(
        "/payments/stripe/webhook",
        content=b"{}",
        headers={"stripe-signature": "test-signature"},
    )
    assert first.status_code == 200
    assert first.json()["paid"] is True
    assert first.json()["tickets_issued"] == 1

    second = await client.post(
        "/payments/stripe/webhook",
        content=b"{}",
        headers={"stripe-signature": "test-signature"},
    )
    assert second.status_code == 200
    assert second.json()["already_processed"] is True

    await db_session.refresh(order)
    await db_session.refresh(payment)
    await db_session.refresh(inventory)
    await db_session.refresh(reservation)
    ticket_type = await db_session.get(TicketType, item.ticket_type_id)
    tickets = (await db_session.execute(
        select(Ticket).where(Ticket.order_item_id == item.id)
    )).scalars().all()

    assert order.status == OrderStatus.PAID.value
    assert payment.status == PaymentStatus.COMPLETED
    assert inventory.reserved == 0
    assert inventory.sold == 1
    assert ticket_type.quantity_reserved == 0
    assert ticket_type.quantity_sold == 1
    assert reservation.status == "confirmed"
    assert len(tickets) == 1
    assert tickets[0].code == tickets[0].qr_data


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("session_overrides", "expected_status"),
    [
        ({"amount_total": 2400}, 400),
        ({"currency": "usd"}, 400),
        ({"id": "cs_test_wrong_session"}, 409),
    ],
)
async def test_paid_webhook_rejects_mismatched_payment(
    client: AsyncClient, db_session, monkeypatch, session_overrides, expected_status
):
    from app.routers import payments as payments_router

    user, order, item, inventory, reservation = await _create_checkout_fixture(db_session)
    monkeypatch.setattr(payments_router.settings, "STRIPE_WEBHOOK_SECRET", "whsec_test_example")

    payment = Payment(
        order_id=order.id,
        provider="stripe",
        provider_id="cs_test_paid",
        amount=25,
        currency="EUR",
        status=PaymentStatus.PENDING,
    )
    db_session.add(payment)
    await db_session.commit()

    session = {
        "id": "cs_test_paid",
        "mode": "payment",
        "payment_status": "paid",
        "client_reference_id": str(order.id),
        "metadata": {"order_id": str(order.id), "user_id": str(user.id)},
        "amount_total": 2500,
        "currency": "eur",
    }
    session.update(session_overrides)
    stripe_event = {
        "type": "checkout.session.completed",
        "data": {"object": session},
    }
    monkeypatch.setattr(
        payments_router.stripe.Webhook,
        "construct_event",
        Mock(return_value=stripe_event),
    )

    response = await client.post(
        "/payments/stripe/webhook",
        content=b"{}",
        headers={"stripe-signature": "test-signature"},
    )
    assert response.status_code == expected_status

    await db_session.refresh(order)
    await db_session.refresh(payment)
    await db_session.refresh(inventory)
    await db_session.refresh(reservation)
    tickets = (
        await db_session.execute(
            select(Ticket).where(Ticket.order_item_id == item.id)
        )
    ).scalars().all()

    assert order.status == OrderStatus.PENDING.value
    assert payment.status == PaymentStatus.PENDING
    assert inventory.reserved == 1
    assert inventory.sold == 0
    assert reservation.status == "active"
    assert tickets == []
