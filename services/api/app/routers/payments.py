from base64 import b64encode
from io import BytesIO

import qrcode
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models.event import Event
from app.models.order import Order, OrderItem, OrderStatus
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
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.user_id == user.id)
    )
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
async def unavailable_checkout(
    order_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.user_id == user.id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    raise HTTPException(
        status_code=503,
        detail="Online plaćanje trenutno nije aktivirano. Vaša rezervacija nije naplaćena.",
    )
