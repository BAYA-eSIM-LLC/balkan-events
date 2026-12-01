from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models.event import Event
from app.models.organization import OrganizationMember
from app.models.ticket import Ticket, TicketType
from app.models.user import User, UserRole

router = APIRouter(prefix="/check-in", tags=["check-in"])

SCANNER_ORG_ROLES = {"owner", "admin", "event_manager", "scanner", "staff"}
GLOBAL_SCANNER_ROLES = {
    UserRole.ADMIN.value,
    UserRole.SUPERADMIN.value,
    UserRole.SECURITY_ADMIN.value,
}


class ScanRequest(BaseModel):
    code: str = Field(min_length=8, max_length=100)


@router.post("/scan")
async def scan_ticket(
    data: ScanRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ticket, TicketType, Event)
        .join(TicketType, Ticket.ticket_type_id == TicketType.id)
        .join(Event, TicketType.event_id == Event.id)
        .where(Ticket.code == data.code)
    )
    record = result.one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Ulaznica nije pronađena ili nije važeća.")

    ticket, ticket_type, event = record

    if user.role not in GLOBAL_SCANNER_ROLES:
        membership = await db.execute(
            select(OrganizationMember.id).where(
                OrganizationMember.user_id == user.id,
                OrganizationMember.organization_id == event.organization_id,
                OrganizationMember.role.in_(SCANNER_ORG_ROLES),
            )
        )
        if membership.scalar_one_or_none() is None:
            raise HTTPException(status_code=403, detail="Nemate ovlaštenje za kontrolu ulaza na ovaj događaj.")

    if ticket.is_used:
        return {
            "valid": False,
            "already_used": True,
            "message": "Ova ulaznica je već iskorištena.",
            "ticket_id": ticket.id,
            "event": event.title,
            "ticket_type": ticket_type.name,
            "used_at": ticket.used_at.isoformat() if ticket.used_at else None,
        }

    now = datetime.utcnow()
    claimed = await db.execute(
        update(Ticket)
        .where(Ticket.id == ticket.id, Ticket.is_used.is_(False))
        .values(is_used=True, used_at=now, used_by=str(user.id))
        .returning(Ticket.id)
    )
    claimed_id = claimed.scalar_one_or_none()
    if claimed_id is None:
        await db.rollback()
        return {
            "valid": False,
            "already_used": True,
            "message": "Ova ulaznica je upravo iskorištena na drugom ulazu.",
            "ticket_id": ticket.id,
            "event": event.title,
            "ticket_type": ticket_type.name,
        }

    await db.commit()
    return {
        "valid": True,
        "already_used": False,
        "message": "Ulaznica je važeća. Ulaz odobren.",
        "ticket_id": ticket.id,
        "event": event.title,
        "ticket_type": ticket_type.name,
        "used_at": now.isoformat(),
    }
