from datetime import datetime, timedelta
from uuid import uuid4

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.event import Event, EventStatus
from app.models.organization import Organization, OrganizationMember
from app.models.ticket import Ticket, TicketType
from app.models.user import User
from app.security import hash_password


async def _scanner_fixture(db: AsyncSession, client: AsyncClient, with_membership: bool = True):
    unique = uuid4().hex
    user = User(
        email=f"scanner-{unique}@test.com",
        password_hash=hash_password("pass123456"),
        full_name="Gate Scanner",
    )
    org = Organization(name="Check-in Org", slug=f"check-in-org-{unique}")
    db.add_all([user, org])
    await db.flush()

    event = Event(
        organization_id=org.id,
        title="Check-in Test Event",
        slug=f"check-in-event-{unique}",
        start_at=datetime.utcnow() + timedelta(days=5),
        status=EventStatus.PUBLISHED.value,
        is_published=True,
    )
    db.add(event)
    await db.flush()

    ticket_type = TicketType(
        event_id=event.id,
        name="General Admission",
        price=20,
        currency="EUR",
        quantity_total=10,
        quantity_sold=1,
        quantity_reserved=0,
        is_active=True,
    )
    db.add(ticket_type)
    await db.flush()

    code = f"qr-{unique}"
    ticket = Ticket(
        ticket_type_id=ticket_type.id,
        code=code,
        qr_data=code,
        is_used=False,
    )
    db.add(ticket)

    if with_membership:
        db.add(OrganizationMember(
            user_id=user.id,
            organization_id=org.id,
            role="scanner",
        ))

    await db.commit()
    login = await client.post(
        "/auth/login",
        json={"email": user.email, "password": "pass123456"},
    )
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    return ticket, headers, event, ticket_type


@pytest.mark.asyncio
async def test_checkin_accepts_ticket_once_and_rejects_reuse(
    client: AsyncClient, db_session: AsyncSession
):
    ticket, headers, event, ticket_type = await _scanner_fixture(db_session, client)

    first = await client.post("/check-in/scan", headers=headers, json={"code": ticket.code})
    assert first.status_code == 200
    assert first.json()["valid"] is True
    assert first.json()["already_used"] is False
    assert first.json()["event"] == event.title
    assert first.json()["ticket_type"] == ticket_type.name

    await db_session.refresh(ticket)
    assert ticket.is_used is True
    assert ticket.used_at is not None

    second = await client.post("/check-in/scan", headers=headers, json={"code": ticket.code})
    assert second.status_code == 200
    assert second.json()["valid"] is False
    assert second.json()["already_used"] is True


@pytest.mark.asyncio
async def test_checkin_rejects_unknown_ticket(
    client: AsyncClient, db_session: AsyncSession
):
    _, headers, _, _ = await _scanner_fixture(db_session, client)
    response = await client.post(
        "/check-in/scan",
        headers=headers,
        json={"code": "unknown-ticket-code"},
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_checkin_requires_membership_in_event_organization(
    client: AsyncClient, db_session: AsyncSession
):
    ticket, headers, _, _ = await _scanner_fixture(
        db_session, client, with_membership=False
    )
    response = await client.post(
        "/check-in/scan",
        headers=headers,
        json={"code": ticket.code},
    )
    assert response.status_code == 403

    await db_session.refresh(ticket)
    assert ticket.is_used is False
