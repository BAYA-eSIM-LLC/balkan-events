import pytest
from datetime import datetime, timedelta
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from httpx import AsyncClient

from app.models.event import Event, EventStatus
from app.models.inventory import TicketInventory
from app.models.order import Order, OrderItem
from app.models.organization import Organization
from app.models.reservation import Reservation
from app.models.ticket import TicketType
from app.models.user import User
from app.security import hash_password


@pytest.mark.asyncio
async def test_order_reserves_inventory_atomically(client: AsyncClient, db_session: AsyncSession):
    user = User(
        email="buyer-order@test.com",
        password_hash=hash_password("pass123456"),
        full_name="Ticket Buyer",
    )
    db_session.add(user)
    org = Organization(name="Order Test Org", slug="order-test-org")
    db_session.add(org)
    await db_session.flush()

    event = Event(
        organization_id=org.id,
        title="Order Test Event",
        slug="order-test-event",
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
        quantity_total=8,
        quantity_sold=1,
        quantity_reserved=1,
        is_active=True,
    )
    db_session.add(ticket_type)
    await db_session.flush()
    inventory = TicketInventory(
        ticket_type_id=ticket_type.id,
        available=6,
        reserved=1,
        sold=1,
    )
    db_session.add(inventory)
    await db_session.commit()

    login = await client.post(
        "/auth/login",
        json={"email": user.email, "password": "pass123456"},
    )
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    response = await client.post(
        "/orders",
        headers=headers,
        json={"items": [{"ticket_type_id": ticket_type.id, "quantity": 2}]},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "reserved"
    assert payload["total_amount"] == "50.00"
    assert payload["currency"] == "EUR"

    await db_session.refresh(inventory)
    await db_session.refresh(ticket_type)
    assert inventory.available == 4
    assert inventory.reserved == 3
    assert ticket_type.quantity_reserved == 3

    order = await db_session.get(Order, payload["id"])
    assert order is not None
    assert order.user_id == user.id
    assert order.status == "pending"

    items = (await db_session.execute(
        select(OrderItem).where(OrderItem.order_id == order.id)
    )).scalars().all()
    assert len(items) == 1
    assert items[0].quantity == 2

    reservations = (await db_session.execute(
        select(Reservation).where(
            Reservation.user_id == user.id,
            Reservation.ticket_type_id == ticket_type.id,
            Reservation.status == "active",
        )
    )).scalars().all()
    assert len(reservations) == 1
    assert reservations[0].quantity == 2
    assert reservations[0].order_item_id == items[0].id

    status = await client.get(f"/payments/status/{order.id}", headers=headers)
    assert status.status_code == 200
    assert status.json()["status"] == "reserved"

    checkout = await client.post(f"/payments/checkout/{order.id}", headers=headers)
    assert checkout.status_code == 503
    assert "nije konfigurirano" in checkout.json()["detail"]


@pytest.mark.asyncio
async def test_order_rejects_insufficient_inventory_without_partial_reservation(
    client: AsyncClient, db_session: AsyncSession
):
    user = User(
        email="buyer-short@test.com",
        password_hash=hash_password("pass123456"),
        full_name="Ticket Buyer",
    )
    db_session.add(user)
    org = Organization(name="Short Stock Org", slug="short-stock-org")
    db_session.add(org)
    await db_session.flush()
    event = Event(
        organization_id=org.id,
        title="Short Stock Event",
        slug="short-stock-event",
        start_at=datetime.utcnow() + timedelta(days=10),
        status=EventStatus.PUBLISHED.value,
        is_published=True,
    )
    db_session.add(event)
    await db_session.flush()
    ticket_type = TicketType(
        event_id=event.id,
        name="Limited",
        price=10,
        currency="EUR",
        quantity_total=1,
        quantity_sold=0,
        quantity_reserved=0,
        is_active=True,
    )
    db_session.add(ticket_type)
    await db_session.flush()
    inventory = TicketInventory(
        ticket_type_id=ticket_type.id,
        available=1,
        reserved=0,
        sold=0,
    )
    db_session.add(inventory)
    await db_session.commit()

    login = await client.post(
        "/auth/login",
        json={"email": user.email, "password": "pass123456"},
    )
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    response = await client.post(
        "/orders",
        headers=headers,
        json={"items": [{"ticket_type_id": ticket_type.id, "quantity": 2}]},
    )
    assert response.status_code == 409

    await db_session.refresh(inventory)
    assert inventory.available == 1
    assert inventory.reserved == 0
    orders = (await db_session.execute(
        select(Order).where(Order.user_id == user.id)
    )).scalars().all()
    assert orders == []



@pytest.mark.asyncio
async def test_order_reclaims_expired_ticket_hold(client: AsyncClient, db_session: AsyncSession):
    user = User(
        email="buyer-expired@test.com",
        password_hash=hash_password("pass123456"),
        full_name="Ticket Buyer",
    )
    db_session.add(user)
    org = Organization(name="Expired Hold Org", slug="expired-hold-org")
    db_session.add(org)
    await db_session.flush()
    event = Event(
        organization_id=org.id,
        title="Expired Hold Event",
        slug="expired-hold-event",
        start_at=datetime.utcnow() + timedelta(days=10),
        status=EventStatus.PUBLISHED.value,
        is_published=True,
    )
    db_session.add(event)
    await db_session.flush()
    ticket_type = TicketType(
        event_id=event.id,
        name="Last Ticket",
        price=15,
        currency="EUR",
        quantity_total=1,
        quantity_sold=0,
        quantity_reserved=1,
        is_active=True,
    )
    db_session.add(ticket_type)
    await db_session.flush()
    inventory = TicketInventory(
        ticket_type_id=ticket_type.id,
        available=0,
        reserved=1,
        sold=0,
    )
    expired = Reservation(
        ticket_type_id=ticket_type.id,
        user_id=user.id,
        quantity=1,
        status="active",
        expires_at=datetime.utcnow() - timedelta(minutes=5),
    )
    db_session.add_all([inventory, expired])
    await db_session.commit()

    login = await client.post(
        "/auth/login",
        json={"email": user.email, "password": "pass123456"},
    )
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    availability = await client.get(f"/events/{event.id}/ticket-types")
    assert availability.status_code == 200
    assert availability.json()[0]["available"] == 1

    response = await client.post(
        "/orders",
        headers=headers,
        json={"items": [{"ticket_type_id": ticket_type.id, "quantity": 1}]},
    )
    assert response.status_code == 200

    await db_session.refresh(inventory)
    await db_session.refresh(ticket_type)
    await db_session.refresh(expired)
    assert inventory.available == 0
    assert inventory.reserved == 1
    assert ticket_type.quantity_reserved == 1
    assert expired.status == "released"
