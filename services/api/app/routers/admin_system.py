from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from datetime import datetime
from app.database import get_db
from app.deps import get_current_user, require_role
from app.models.user import User, UserRole, ADMIN_ROLES
from app.models.organization import Organization
from app.models.event import Event, EventStatus
from app.models.audit import AuditLog
from app.models.support import SupportTicket, AdminNote
from app.models.ledger import LedgerEntry
from app.models.order import Order
from app.models.ticket import Ticket, TicketType

router = APIRouter(prefix="/admin", tags=["admin-system"])
public_support = APIRouter(prefix="/support", tags=["support"])

ADMIN_ONLY = (UserRole.ADMIN, UserRole.SUPERADMIN)
MODERATOR_ROLES = (UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.EVENT_MODERATOR)
REVIEWER_ROLES = (UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.ORGANIZER_REVIEWER)
SUPPORT_ROLES = (UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.SUPPORT_ADMIN)
FINANCE_ROLES = (UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.FINANCE_ADMIN)
SECURITY_ROLES = (UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.SECURITY_ADMIN)
NOTE_ROLES = (UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.SUPPORT_ADMIN, UserRole.EVENT_MODERATOR, UserRole.ORGANIZER_REVIEWER)

def require_admin_role(*roles: UserRole):
    return require_role(*roles)

async def log_audit(db: AsyncSession, user_id: int, action: str, entity_type: str = None, entity_id: int = None, details: dict = None):
    entry = AuditLog(user_id=user_id, action=action, entity_type=entity_type, entity_id=entity_id, details=details)
    db.add(entry)
    await db.commit()

def paginate(page: int, page_size: int):
    page = max(1, page)
    page_size = min(max(1, page_size), 100)
    return page, page_size

@router.get("/dashboard")
async def dashboard(user: User = Depends(require_admin_role(*ADMIN_ONLY)), db: AsyncSession = Depends(get_db)):
    users_count = await db.scalar(select(func.count(User.id)))
    orgs_count = await db.scalar(select(func.count(Organization.id)))
    events_count = await db.scalar(select(func.count(Event.id)))
    published = await db.scalar(select(func.count(Event.id)).where(Event.status == EventStatus.PUBLISHED.value))
    pending_orgs = await db.scalar(select(func.count(Organization.id)).where(Organization.verification_status == "SUBMITTED"))
    open_tickets = await db.scalar(select(func.count(SupportTicket.id)).where(SupportTicket.status == "OPEN"))
    orders_count = await db.scalar(select(func.count(Order.id)))
    tickets_count = await db.scalar(select(func.count(Ticket.id)))
    return {
        "users": users_count or 0,
        "organizations": orgs_count or 0,
        "events": events_count or 0,
        "published_events": published or 0,
        "pending_verifications": pending_orgs or 0,
        "open_support_tickets": open_tickets or 0,
        "orders": orders_count or 0,
        "issued_tickets": tickets_count or 0,
        "note": "Real counts from database only. No estimated or fake financial data."
    }

@router.get("/users")
async def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    role: str = None,
    active: bool = None,
    search: str = Query(None, alias="q", max_length=255),
    user: User = Depends(require_admin_role(*ADMIN_ONLY)),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    q = select(User)
    if role:
        q = q.where(User.role == role)
    if active is not None:
        q = q.where(User.is_active == active)
    if search:
        search_term = search.strip()
        if search_term:
            filters = [User.email.ilike(f"%{search_term}%"), User.full_name.ilike(f"%{search_term}%")]
            if search_term.isdigit():
                filters.append(User.id == int(search_term))
            q = q.where(or_(*filters))
    total = await db.scalar(select(func.count()).select_from(q.subquery()))
    q = q.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    users = result.scalars().all()
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{"id": u.id, "email": u.email, "full_name": u.full_name, "role": u.role, "is_active": u.is_active, "created_at": u.created_at.isoformat() if u.created_at else None} for u in users]
    }

@router.patch("/users/{user_id}/role")
async def change_user_role(user_id: int, new_role: str, user: User = Depends(require_admin_role(UserRole.SUPERADMIN)), db: AsyncSession = Depends(get_db)):
    if new_role not in [r.value for r in UserRole]:
        raise HTTPException(400, "Invalid role")
    if user_id == user.id:
        raise HTTPException(403, "Cannot change your own role")
    target = await db.get(User, user_id)
    if not target:
        raise HTTPException(404, "User not found")
    old_role = target.role
    if old_role == UserRole.SUPERADMIN.value and new_role != UserRole.SUPERADMIN.value:
        superadmin_count = await db.scalar(select(func.count(User.id)).where(User.role == UserRole.SUPERADMIN.value))
        if (superadmin_count or 0) <= 1:
            raise HTTPException(409, "Cannot demote the last Super Admin")
    target.role = new_role
    await db.commit()
    await log_audit(db, user.id, "user.role_changed", "user", user_id, {"from": old_role, "to": new_role})
    return {"id": target.id, "role": target.role}

@router.patch("/users/{user_id}/active")
async def set_user_active(user_id: int, active: bool, user: User = Depends(require_admin_role(*ADMIN_ONLY)), db: AsyncSession = Depends(get_db)):
    if user_id == user.id:
        raise HTTPException(403, "Cannot change own active status")
    target = await db.get(User, user_id)
    if not target:
        raise HTTPException(404, "User not found")
    if target.role == UserRole.SUPERADMIN.value and not active:
        if user.role != UserRole.SUPERADMIN.value:
            raise HTTPException(403, "Only a Super Admin can deactivate another Super Admin")
        active_superadmins = await db.scalar(select(func.count(User.id)).where(User.role == UserRole.SUPERADMIN.value, User.is_active == True))
        if (active_superadmins or 0) <= 1:
            raise HTTPException(409, "Cannot deactivate the last active Super Admin")
    target.is_active = active
    await db.commit()
    await log_audit(db, user.id, "user.active_changed", "user", user_id, {"active": active})
    return {"id": target.id, "is_active": target.is_active}

@router.get("/organizations/pending")
async def pending_organizations(user: User = Depends(require_admin_role(*REVIEWER_ROLES)), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Organization).where(Organization.verification_status == "SUBMITTED"))
    orgs = result.scalars().all()
    return [{"id": o.id, "name": o.name, "slug": o.slug, "email": o.email, "phone": o.phone, "legal_form": o.legal_form, "registration_number": o.registration_number, "vat_number": o.vat_number, "address": o.address, "postal_code": o.postal_code, "website": o.website, "description": o.description, "contact_person": o.contact_person, "org_type": o.org_type, "verification_status": o.verification_status, "submitted_at": o.verification_submitted_at.isoformat() if o.verification_submitted_at else None} for o in orgs]

@router.post("/organizations/{org_id}/approve")
async def approve_organization(org_id: int, user: User = Depends(require_admin_role(*REVIEWER_ROLES)), db: AsyncSession = Depends(get_db)):
    org = await db.get(Organization, org_id)
    if not org:
        raise HTTPException(404, "Organization not found")
    org.verification_status = "VERIFIED"
    org.verified_at = datetime.utcnow()
    org.verified_by = user.id
    org.is_verified = True
    org.rejection_reason = None
    await db.commit()
    await log_audit(db, user.id, "org.approved", "organization", org_id)
    return {"id": org.id, "verification_status": org.verification_status}

@router.post("/organizations/{org_id}/reject")
async def reject_organization(org_id: int, reason: str, user: User = Depends(require_admin_role(*REVIEWER_ROLES)), db: AsyncSession = Depends(get_db)):
    org = await db.get(Organization, org_id)
    if not org:
        raise HTTPException(404, "Organization not found")
    if not reason or not reason.strip():
        raise HTTPException(400, "Rejection reason is required")
    org.verification_status = "REJECTED"
    org.is_verified = False
    org.rejection_reason = reason.strip()
    await db.commit()
    await log_audit(db, user.id, "org.rejected", "organization", org_id, {"reason": reason})
    return {"id": org.id, "verification_status": org.verification_status}

@router.get("/events/moderation")
async def events_for_moderation(status: str = "SUBMITTED", user: User = Depends(require_admin_role(*MODERATOR_ROLES)), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).where(Event.status == status))
    events = result.scalars().all()
    return [{"id": e.id, "title": e.title, "status": e.status, "slug": e.slug} for e in events]

@router.post("/events/{event_id}/status")
async def change_event_status(event_id: int, new_status: str, user: User = Depends(require_admin_role(*MODERATOR_ROLES)), db: AsyncSession = Depends(get_db)):
    if new_status not in [s.value for s in EventStatus]:
        raise HTTPException(400, "Invalid status")
    event = await db.get(Event, event_id)
    if not event:
        raise HTTPException(404, "Event not found")
    old = event.status
    event.status = new_status
    if new_status == EventStatus.PUBLISHED.value:
        event.is_published = True
        event.published_at = event.published_at or datetime.utcnow()
    elif new_status in {EventStatus.SUSPENDED.value, EventStatus.CANCELLED.value}:
        event.is_published = False
    await db.commit()
    await log_audit(db, user.id, "event.status_changed", "event", event_id, {"from": old, "to": new_status})
    return {"id": event.id, "status": event.status}

# --- Support Tickets (admin) ---
@router.get("/support/tickets")
async def list_tickets(
    status: str = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(require_admin_role(*SUPPORT_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    q = select(SupportTicket)
    if status:
        q = q.where(SupportTicket.status == status)
    total = await db.scalar(select(func.count()).select_from(q.subquery()))
    q = q.order_by(SupportTicket.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    tickets = result.scalars().all()
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{"id": t.id, "subject": t.subject, "body": t.body, "status": t.status, "priority": t.priority, "user_id": t.user_id, "assigned_to": t.assigned_to, "created_at": t.created_at.isoformat() if t.created_at else None, "updated_at": t.updated_at.isoformat() if t.updated_at else None} for t in tickets]
    }

@router.post("/support/tickets/{ticket_id}/status")
async def update_ticket_status(ticket_id: int, status: str, user: User = Depends(require_admin_role(*SUPPORT_ROLES)), db: AsyncSession = Depends(get_db)):
    ticket = await db.get(SupportTicket, ticket_id)
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    if status not in {"OPEN", "IN_PROGRESS", "CLOSED"}:
        raise HTTPException(400, "Invalid ticket status")
    ticket.status = status
    ticket.closed_at = datetime.utcnow() if status == "CLOSED" else None
    await db.commit()
    await log_audit(db, user.id, "ticket.status_changed", "support_ticket", ticket_id, {"status": status})
    return {"id": ticket.id, "status": ticket.status}

@router.post("/support/tickets/{ticket_id}/assign")
async def assign_ticket(ticket_id: int, assignee_id: int, user: User = Depends(require_admin_role(*SUPPORT_ROLES)), db: AsyncSession = Depends(get_db)):
    ticket = await db.get(SupportTicket, ticket_id)
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    assignee = await db.get(User, assignee_id)
    if not assignee or assignee.role not in ADMIN_ROLES or not assignee.is_active:
        raise HTTPException(400, "Assignee must be an active admin")
    ticket.assigned_to = assignee_id
    await db.commit()
    await log_audit(db, user.id, "ticket.assigned", "support_ticket", ticket_id, {"assignee_id": assignee_id})
    return {"id": ticket.id, "assigned_to": ticket.assigned_to}

# --- Admin Notes CRUD ---
@router.post("/notes")
async def create_note(
    entity_type: str,
    entity_id: int,
    note: str,
    user: User = Depends(require_admin_role(*NOTE_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    if entity_type not in ("user", "organization", "event", "support_ticket"):
        raise HTTPException(400, "Invalid entity_type")
    n = AdminNote(admin_id=user.id, entity_type=entity_type, entity_id=entity_id, note=note)
    db.add(n)
    await db.commit()
    await db.refresh(n)
    await log_audit(db, user.id, "note.created", entity_type, entity_id, {"note_id": n.id})
    return {"id": n.id, "entity_type": n.entity_type, "entity_id": n.entity_id, "note": n.note, "created_at": n.created_at.isoformat()}

@router.get("/notes")
async def list_notes(
    entity_type: str = None,
    entity_id: int = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(require_admin_role(*NOTE_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    q = select(AdminNote)
    if entity_type:
        q = q.where(AdminNote.entity_type == entity_type)
    if entity_id is not None:
        q = q.where(AdminNote.entity_id == entity_id)
    total = await db.scalar(select(func.count()).select_from(q.subquery()))
    q = q.order_by(AdminNote.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    notes = result.scalars().all()
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{"id": n.id, "admin_id": n.admin_id, "entity_type": n.entity_type, "entity_id": n.entity_id, "note": n.note, "created_at": n.created_at.isoformat()} for n in notes]
    }

@router.patch("/notes/{note_id}")
async def update_note(note_id: int, note: str, user: User = Depends(require_admin_role(*NOTE_ROLES)), db: AsyncSession = Depends(get_db)):
    n = await db.get(AdminNote, note_id)
    if not n:
        raise HTTPException(404, "Note not found")
    if n.admin_id != user.id and user.role != UserRole.SUPERADMIN.value:
        raise HTTPException(403, "Only author or superadmin can edit")
    n.note = note
    await db.commit()
    await log_audit(db, user.id, "note.updated", n.entity_type, n.entity_id, {"note_id": note_id})
    return {"id": n.id, "note": n.note}

@router.delete("/notes/{note_id}")
async def delete_note(note_id: int, user: User = Depends(require_admin_role(*NOTE_ROLES)), db: AsyncSession = Depends(get_db)):
    n = await db.get(AdminNote, note_id)
    if not n:
        raise HTTPException(404, "Note not found")
    if n.admin_id != user.id and user.role != UserRole.SUPERADMIN.value:
        raise HTTPException(403, "Only author or superadmin can delete")
    await db.delete(n)
    await db.commit()
    await log_audit(db, user.id, "note.deleted", n.entity_type, n.entity_id, {"note_id": note_id})
    return {"deleted": True, "id": note_id}

# --- Audit with pagination ---
@router.get("/audit")
async def audit_log(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    user: User = Depends(require_admin_role(*SECURITY_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    total = await db.scalar(select(func.count(AuditLog.id)))
    q = select(AuditLog).order_by(AuditLog.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    logs = result.scalars().all()
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{"id": l.id, "user_id": l.user_id, "action": l.action, "entity_type": l.entity_type, "entity_id": l.entity_id, "details": l.details, "created_at": l.created_at.isoformat() if l.created_at else None} for l in logs]
    }

# --- Read-only commerce operations ---
@router.get("/orders")
async def admin_orders(
    status: str = None,
    q: str = Query(None, max_length=100),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    user: User = Depends(require_admin_role(*ADMIN_ONLY)),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    base = select(Order.id, User.email).join(User, User.id == Order.user_id)
    if status:
        base = base.where(Order.status == status)
    if q:
        term = q.strip()
        if term:
            filters = [User.email.ilike(f"%{term}%")]
            if term.isdigit():
                filters.append(Order.id == int(term))
            base = base.where(or_(*filters))
    total = await db.scalar(select(func.count()).select_from(base.subquery()))
    rows = await db.execute(
        select(Order, User.email)
        .join(User, User.id == Order.user_id)
        .where(Order.id.in_(select(base.subquery().c.id)))
        .order_by(Order.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{
            "id": order.id,
            "user_email": email,
            "status": order.status,
            "total_amount": str(order.total_amount),
            "currency": order.currency,
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "reserved_until": order.reserved_until.isoformat() if order.reserved_until else None
        } for order, email in rows.all()]
    }


@router.get("/tickets")
async def admin_tickets(
    used: bool = None,
    q: str = Query(None, max_length=100),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    user: User = Depends(require_admin_role(*ADMIN_ONLY)),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    base = select(Ticket.id).join(TicketType, TicketType.id == Ticket.ticket_type_id).join(Event, Event.id == TicketType.event_id)
    if used is not None:
        base = base.where(Ticket.is_used == used)
    if q:
        term = q.strip()
        if term:
            filters = [Event.title.ilike(f"%{term}%"), TicketType.name.ilike(f"%{term}%")]
            if term.isdigit():
                filters.append(Ticket.id == int(term))
            base = base.where(or_(*filters))
    total = await db.scalar(select(func.count()).select_from(base.subquery()))
    rows = await db.execute(
        select(Ticket, TicketType.name, Event.title)
        .join(TicketType, TicketType.id == Ticket.ticket_type_id)
        .join(Event, Event.id == TicketType.event_id)
        .where(Ticket.id.in_(select(base.subquery().c.id)))
        .order_by(Ticket.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{
            "id": ticket.id,
            "code_suffix": ticket.code[-4:] if ticket.code else None,
            "ticket_type": type_name,
            "event_title": event_title,
            "is_used": ticket.is_used,
            "used_at": ticket.used_at.isoformat() if ticket.used_at else None,
            "used_by": ticket.used_by,
            "created_at": ticket.created_at.isoformat() if ticket.created_at else None
        } for ticket, type_name, event_title in rows.all()]
    }


@router.get("/finance/overview")
async def finance_overview(user: User = Depends(require_admin_role(*FINANCE_ROLES)), db: AsyncSession = Depends(get_db)):
    ledger_count = await db.scalar(select(func.count(LedgerEntry.id)))
    return {
        "ledger_entries": ledger_count or 0,
        "note": "Financial data is append-only. No payouts or live payments are active. Counts only."
    }

# --- Public Support (authenticated user) ---
@public_support.post("/tickets")
async def create_ticket(subject: str, body: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    t = SupportTicket(user_id=user.id, subject=subject, body=body, status="OPEN")
    db.add(t)
    await db.commit()
    await db.refresh(t)
    return {"id": t.id, "subject": t.subject, "status": t.status, "created_at": t.created_at.isoformat()}

@public_support.get("/tickets")
async def my_tickets(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    page, page_size = paginate(page, page_size)
    q = select(SupportTicket).where(SupportTicket.user_id == user.id)
    total = await db.scalar(select(func.count()).select_from(q.subquery()))
    q = q.order_by(SupportTicket.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    tickets = result.scalars().all()
    return {
        "total": total or 0,
        "page": page,
        "page_size": page_size,
        "items": [{"id": t.id, "subject": t.subject, "status": t.status, "created_at": t.created_at.isoformat() if t.created_at else None} for t in tickets]
    }

@public_support.get("/tickets/{ticket_id}")
async def get_my_ticket(ticket_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    t = await db.get(SupportTicket, ticket_id)
    if not t or t.user_id != user.id:
        raise HTTPException(404, "Ticket not found")
    return {"id": t.id, "subject": t.subject, "body": t.body, "status": t.status, "created_at": t.created_at.isoformat() if t.created_at else None}
