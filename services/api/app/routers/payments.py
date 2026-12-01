from base64 import b64encode
from datetime import datetime, timedelta
from decimal import Decimal, ROUND_HALF_UP
from io import BytesIO
import secrets

import qrcode
import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.deps import get_current_user
from app.models.event import Event
from app.models.inventory import TicketInventory
from app.models.order import Order, OrderItem, OrderStatus
from app.models.payment import Payment, PaymentStatus
from app.models.reservation import Reservation
from app.models.ticket import Ticket, TicketType
from app.models.user import User

router = APIRouter(prefix="/payments", tags=["payments"])


def _qr_data_uri(value: str) -> str:
    image = qrcode.make(value)
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return "data:image/png;base64," + b64encode(buffer.getvalue()).decode("ascii")


@router.get("/my-tickets")
async def my_tickets(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ticket, TicketType, Event, OrderItem, Order)
        .join(TicketType, Ticket.ticket_type_id == TicketType.id)
        .join(Event, TicketType.event_id == Event.id)
        .join(OrderItem, Ticket.order_item_id == OrderItem.id)
        .join(Order, OrderItem.order_id == Order.id)
        .where(Order.user_id == user.id, Order.status == OrderStatus.PAID)
        .order_by(Ticket.created_at.desc())
    )
    rows = []
    for ticket, ticket_type, event, item, order in result.all():
        qr_value = ticket.qr_data or ticket.code
        status_value = order.status.value if hasattr(order.status, "value") else str(order.status)
        rows.append({
            "id": ticket.id,
            "code": ticket.code,
            "qr_png": _qr_data_uri(qr_value),
            "event_title": event.title,
            "event_image": event.image_url,
            "start_at": event.start_at.isoformat() if event.start_at else None,
            "venue_name": event.venue_name,
            "city": event.city,
            "ticket_type": ticket_type.name,
            "reference": f"BE-{order.id}",
            "total_amount": str(order.total_amount),
            "currency": order.currency,
            "order_status": status_value,
            "is_used": bool(ticket.is_used),
        })
    return rows


@router.get("/status/{order_id}")
async def order_status(
    order_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Order).where(Order.id == order_id, Order.user_id == user.id))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    status_value = order.status.value if hasattr(order.status, "value") else str(order.status)
    if status_value == OrderStatus.PENDING.value:
        status_value = "reserved" if order.reserved_until and order.reserved_until > datetime.utcnow() else "expired"
    return {
        "id": order.id,
        "reference": f"BE-{order.id}",
        "status": status_value,
        "total_amount": str(order.total_amount),
        "currency": order.currency,
        "reserved_until": order.reserved_until.isoformat() if order.reserved_until else None,
    }


@router.post("/checkout/{order_id}")
async def create_checkout(
    order_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Online plaćanje trenutno nije konfigurirano.")
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.user_id == user.id).with_for_update()
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != OrderStatus.PENDING.value:
        raise HTTPException(status_code=409, detail="Narudžba više nije dostupna za plaćanje.")
    now = datetime.utcnow()
    if not order.reserved_until or order.reserved_until <= now + timedelta(minutes=31, seconds=30):
        raise HTTPException(
            status_code=409,
            detail="Rezervacija nema dovoljno vremena za sigurnu naplatu. Molimo odaberite ulaznice ponovo.",
        )

    items_result = await db.execute(
        select(OrderItem, TicketType, Event)
        .join(TicketType, OrderItem.ticket_type_id == TicketType.id)
        .join(Event, TicketType.event_id == Event.id)
        .where(OrderItem.order_id == order.id)
    )
    rows = items_result.all()
    if not rows:
        raise HTTPException(status_code=409, detail="Narudžba nema stavki.")

    currency = order.currency.lower()
    line_items = []
    calculated_total = Decimal("0.00")
    for item, ticket_type, event in rows:
        unit_price = Decimal(str(item.unit_price))
        calculated_total += unit_price * item.quantity
        amount_minor = int((unit_price * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))
        line_items.append({
            "quantity": item.quantity,
            "price_data": {
                "currency": currency,
                "unit_amount": amount_minor,
                "product_data": {
                    "name": f"{event.title} – {ticket_type.name}"[:250],
                },
            },
        })
    if calculated_total != Decimal(str(order.total_amount)):
        raise HTTPException(status_code=409, detail="Iznos narudžbe se ne podudara sa stavkama.")

    payment_result = await db.execute(
        select(Payment).where(Payment.provider == "stripe", Payment.order_id == order.id).with_for_update()
    )
    payment = payment_result.scalar_one_or_none()

    stripe.api_key = settings.STRIPE_SECRET_KEY
    previous_session_id = payment.provider_id if payment and payment.provider_id else None
    if previous_session_id:
        try:
            previous_session = stripe.checkout.Session.retrieve(previous_session_id)
        except stripe.error.StripeError:
            raise HTTPException(status_code=502, detail="Nije moguće provjeriti postojeću Stripe sesiju.")
        if previous_session.status == "open" and previous_session.url:
            return {"checkout_url": previous_session.url, "session_id": previous_session.id}
        if previous_session.status == "complete":
            raise HTTPException(status_code=409, detail="Plaćanje je zaprimljeno i čeka potvrdu. Nemojte pokušavati novu naplatu.")

    idempotency_suffix = previous_session_id or "initial"
    try:
        session = stripe.checkout.Session.create(
            mode="payment",
            line_items=line_items,
            success_url=settings.STRIPE_SUCCESS_URL.replace("{ORDER_ID}", str(order.id)),
            cancel_url=settings.STRIPE_CANCEL_URL + "?order=" + str(order.id),
            client_reference_id=str(order.id),
            metadata={"order_id": str(order.id), "user_id": str(user.id)},
            payment_intent_data={"metadata": {"order_id": str(order.id)}},
            # Stripe Checkout requires at least 30 minutes of remaining lifetime.
            # Use 31 minutes to avoid integer-second rounding at the minimum boundary.
            # The reservation is checked above to outlive this session with a safety margin.
            expires_at=int(now.timestamp()) + 31 * 60,
            idempotency_key=f"balkan-events-order-{order.id}-{idempotency_suffix}",
        )
    except stripe.error.StripeError:
        raise HTTPException(status_code=502, detail="Stripe trenutno ne može pokrenuti plaćanje. Pokušajte ponovo.")

    if payment:
        payment.provider_id = session.id
        payment.amount = order.total_amount
        payment.currency = order.currency
        payment.status = PaymentStatus.PENDING
    else:
        db.add(Payment(
            order_id=order.id,
            provider="stripe",
            provider_id=session.id,
            amount=order.total_amount,
            currency=order.currency,
            status=PaymentStatus.PENDING,
        ))
    await db.commit()
    return {"checkout_url": session.url, "session_id": session.id}


@router.post("/stripe/webhook")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    if not settings.STRIPE_WEBHOOK_SECRET:
        raise HTTPException(status_code=503, detail="Stripe webhook nije konfiguriran.")
    payload = await request.body()
    signature = request.headers.get("stripe-signature", "")
    try:
        event = stripe.Webhook.construct_event(payload, signature, settings.STRIPE_WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError):
        raise HTTPException(status_code=400, detail="Invalid Stripe webhook signature")

    if event["type"] not in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
        return {"received": True, "ignored": True}

    session = event["data"]["object"]
    if session.get("payment_status") != "paid" or session.get("mode") != "payment":
        return {"received": True, "ignored": True}

    metadata = session.get("metadata") or {}
    try:
        order_id = int(metadata.get("order_id") or session.get("client_reference_id"))
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Missing order reference")

    result = await db.execute(select(Order).where(Order.id == order_id).with_for_update())
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if metadata.get("user_id") and str(order.user_id) != str(metadata["user_id"]):
        raise HTTPException(status_code=400, detail="Stripe customer reference does not match order")

    if order.status == OrderStatus.PAID.value:
        return {"received": True, "already_processed": True}

    expected_minor = int((Decimal(str(order.total_amount)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))
    if session.get("amount_total") != expected_minor or (session.get("currency") or "").upper() != order.currency.upper():
        raise HTTPException(status_code=400, detail="Paid amount does not match order")

    payment_result = await db.execute(
        select(Payment).where(Payment.provider == "stripe", Payment.order_id == order.id).with_for_update()
    )
    payment = payment_result.scalar_one_or_none()
    if not payment or payment.provider_id != session.get("id"):
        raise HTTPException(status_code=409, detail="Stripe session does not match order payment")

    item_result = await db.execute(select(OrderItem).where(OrderItem.order_id == order.id).order_by(OrderItem.id))
    items = item_result.scalars().all()
    for item in items:
        reservation_result = await db.execute(
            select(Reservation).where(Reservation.order_item_id == item.id).with_for_update()
        )
        reservation = reservation_result.scalar_one_or_none()
        if not reservation or reservation.status != "active" or reservation.expires_at <= datetime.utcnow():
            raise HTTPException(status_code=409, detail="Reservation is no longer valid; manual reconciliation required")

        inventory_result = await db.execute(
            select(TicketInventory).where(TicketInventory.ticket_type_id == item.ticket_type_id).with_for_update()
        )
        inventory = inventory_result.scalar_one_or_none()
        ticket_type = await db.get(TicketType, item.ticket_type_id)
        if not inventory or not ticket_type or inventory.reserved < item.quantity:
            raise HTTPException(status_code=409, detail="Inventory mismatch; manual reconciliation required")

        inventory.reserved -= item.quantity
        inventory.sold += item.quantity
        inventory.version += 1
        ticket_type.quantity_reserved = max(0, (ticket_type.quantity_reserved or 0) - item.quantity)
        ticket_type.quantity_sold = (ticket_type.quantity_sold or 0) + item.quantity
        reservation.status = "confirmed"
        for _ in range(item.quantity):
            code = secrets.token_urlsafe(24)
            db.add(Ticket(
                ticket_type_id=item.ticket_type_id,
                order_item_id=item.id,
                code=code,
                qr_data=code,
            ))

    order.status = OrderStatus.PAID.value
    payment.status = PaymentStatus.COMPLETED
    await db.commit()
    return {"received": True, "paid": True, "tickets_issued": sum(item.quantity for item in items)}
