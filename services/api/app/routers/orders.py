from datetime import datetime
from decimal import Decimal
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models.event import Event, EventStatus
from app.models.inventory import TicketInventory
from app.models.order import Order, OrderItem, OrderStatus
from app.models.reservation import Reservation
from app.models.ticket import TicketType
from app.models.user import User

router = APIRouter(prefix="/orders", tags=["orders"])


class OrderItemRequest(BaseModel):
    ticket_type_id: int = Field(gt=0)
    quantity: int = Field(ge=1, le=10)


class OrderCreateRequest(BaseModel):
    items: List[OrderItemRequest] = Field(min_length=1, max_length=10)


@router.post("")
async def create_order(
    data: OrderCreateRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Combine duplicate ticket types before locking inventory rows.
    quantities = {}
    for item in data.items:
        quantities[item.ticket_type_id] = quantities.get(item.ticket_type_id, 0) + item.quantity
    if any(quantity > 10 for quantity in quantities.values()):
        raise HTTPException(status_code=422, detail="Maximum 10 tickets per ticket type")

    now = datetime.utcnow()
    expires_at = Reservation.default_expiry()
    locked = []
    total = Decimal("0.00")
    currency = None

    try:
        # Lock ticket types in deterministic order. This also serializes the
        # creation of an inventory row for older ticket types without one.
        for ticket_type_id in sorted(quantities):
            result = await db.execute(
                select(TicketType).where(TicketType.id == ticket_type_id).with_for_update()
            )
            ticket_type = result.scalar_one_or_none()
            if not ticket_type or not ticket_type.is_active:
                raise HTTPException(status_code=404, detail="Ticket type not found")
            event = await db.get(Event, ticket_type.event_id)
            if not event or event.status != EventStatus.PUBLISHED.value:
                raise HTTPException(status_code=404, detail="Event not found")
            if ticket_type.sale_start and ticket_type.sale_start > now:
                raise HTTPException(status_code=409, detail="Ticket sales have not started")
            if ticket_type.sale_end and ticket_type.sale_end < now:
                raise HTTPException(status_code=409, detail="Ticket sales have ended")

            inventory_result = await db.execute(
                select(TicketInventory)
                .where(TicketInventory.ticket_type_id == ticket_type_id)
                .with_for_update()
            )
            inventory = inventory_result.scalar_one_or_none()
            if inventory is None:
                available = (
                    ticket_type.quantity_total
                    - ticket_type.quantity_sold
                    - ticket_type.quantity_reserved
                )
                inventory = TicketInventory(
                    ticket_type_id=ticket_type_id,
                    available=max(0, available),
                    reserved=max(0, ticket_type.quantity_reserved),
                    sold=max(0, ticket_type.quantity_sold),
                )
                db.add(inventory)
                await db.flush()

            # Return expired holds to stock before validating a new reservation.
            expired_result = await db.execute(
                select(Reservation)
                .where(
                    Reservation.ticket_type_id == ticket_type_id,
                    Reservation.status == "active",
                    Reservation.expires_at <= now,
                )
                .with_for_update()
            )
            expired_reservations = expired_result.scalars().all()
            expired_quantity = sum(reservation.quantity for reservation in expired_reservations)
            if expired_quantity:
                inventory.available += expired_quantity
                inventory.reserved = max(0, inventory.reserved - expired_quantity)
                inventory.version += 1
                ticket_type.quantity_reserved = max(
                    0, (ticket_type.quantity_reserved or 0) - expired_quantity
                )
                for reservation in expired_reservations:
                    reservation.status = "released"

            quantity = quantities[ticket_type_id]
            if inventory.available < quantity:
                raise HTTPException(status_code=409, detail="Not enough tickets available")
            item_currency = (ticket_type.currency or "EUR").upper()
            if currency is not None and item_currency != currency:
                raise HTTPException(status_code=409, detail="All tickets in one order must use the same currency")
            currency = item_currency
            total += Decimal(str(ticket_type.price)) * quantity
            locked.append((ticket_type, inventory, quantity))

        order = Order(
            user_id=user.id,
            status=OrderStatus.PENDING.value,
            total_amount=total,
            currency=currency or "EUR",
            reserved_until=expires_at,
        )
        db.add(order)
        await db.flush()

        for ticket_type, inventory, quantity in locked:
            inventory.available -= quantity
            inventory.reserved += quantity
            inventory.version += 1
            ticket_type.quantity_reserved = (ticket_type.quantity_reserved or 0) + quantity
            order_item = OrderItem(
                order_id=order.id,
                ticket_type_id=ticket_type.id,
                quantity=quantity,
                unit_price=ticket_type.price,
            )
            db.add(order_item)
            await db.flush()
            db.add(Reservation(
                ticket_type_id=ticket_type.id,
                order_item_id=order_item.id,
                user_id=user.id,
                quantity=quantity,
                status="active",
                expires_at=expires_at,
            ))

        await db.commit()
        await db.refresh(order)
        return {
            "id": order.id,
            "reference": f"BE-{order.id}",
            "status": "reserved",
            "total_amount": str(order.total_amount),
            "currency": order.currency,
            "reserved_until": order.reserved_until.isoformat() if order.reserved_until else None,
        }
    except HTTPException:
        await db.rollback()
        raise
    except Exception:
        await db.rollback()
        raise
