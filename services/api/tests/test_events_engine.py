import pytest
from httpx import AsyncClient
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.event import Event, EventStatus
from app.models.organization import Organization, OrganizationMember, OrgRole
from app.models.user import User
from app.security import hash_password

@pytest.mark.asyncio
async def test_event_lifecycle_and_visibility(client: AsyncClient, db_session: AsyncSession):
    user = User(email="orguser@example.com", password_hash=hash_password("pass123456"), full_name="Org User", role="ORGANIZER")
    db_session.add(user)
    await db_session.flush()
    org = Organization(name="Test Org", slug="test-org")
    db_session.add(org)
    await db_session.flush()
    db_session.add(OrganizationMember(user_id=user.id, organization_id=org.id, role=OrgRole.OWNER))
    await db_session.commit()

    login = await client.post("/auth/login", json={"email": "orguser@example.com", "password": "pass123456"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    create = await client.post("/organizer/events", headers=headers, json={
        "title": "Test Concert",
        "organization_id": org.id,
        "start_at": (datetime.utcnow() + timedelta(days=10)).isoformat(),
        "timezone": "Europe/Sarajevo"
    })
    assert create.status_code == 200
    eid = create.json()["id"]
    assert create.json()["status"] == "DRAFT"

    pub = await client.get(f"/events/{eid}")
    assert pub.status_code == 404

    sub = await client.post(f"/organizer/events/{eid}/submit", headers=headers)
    assert sub.status_code == 200
    assert sub.json()["status"] == "SUBMITTED"

@pytest.mark.asyncio
async def test_idor_protection(client: AsyncClient, db_session: AsyncSession):
    u1 = User(email="u1@example.com", password_hash=hash_password("pass123456"), full_name="U1", role="ORGANIZER")
    u2 = User(email="u2@example.com", password_hash=hash_password("pass123456"), full_name="U2", role="ORGANIZER")
    db_session.add_all([u1, u2])
    await db_session.flush()
    org = Organization(name="Org1", slug="org1")
    db_session.add(org)
    await db_session.flush()
    db_session.add(OrganizationMember(user_id=u1.id, organization_id=org.id, role=OrgRole.OWNER))
    e = Event(organization_id=org.id, title="Private", slug="private-evt", start_at=datetime.utcnow() + timedelta(days=1), status=EventStatus.DRAFT.value)
    db_session.add(e)
    await db_session.commit()

    login2 = await client.post("/auth/login", json={"email": "u2@example.com", "password": "pass123456"})
    headers2 = {"Authorization": f"Bearer {login2.json()['access_token']}"}

    get_other = await client.get(f"/organizer/events/{e.id}", headers=headers2)
    assert get_other.status_code == 403

@pytest.mark.asyncio
async def test_public_search_pagination(client: AsyncClient, db_session: AsyncSession):
    org = Organization(name="Search Org", slug="search-org")
    db_session.add(org)
    await db_session.flush()
    for i in range(3):
        db_session.add(Event(
            organization_id=org.id, title=f"Event {i}", slug=f"event-{i}",
            start_at=datetime.utcnow() + timedelta(days=i+1),
            status=EventStatus.PUBLISHED.value, is_published=True, city="Sarajevo"
        ))
    await db_session.commit()

    r = await client.get("/events?city=Sarajevo&limit=2")
    assert r.status_code == 200
    assert len(r.json()) <= 2

    s = await client.get("/events/search?q=Event")
    assert s.status_code == 200
    assert len(s.json()) >= 1


@pytest.mark.asyncio
async def test_public_ticket_types_only_returns_sellable_types(client: AsyncClient, db_session: AsyncSession):
    from app.models.ticket import TicketType
    from app.models.inventory import TicketInventory

    org = Organization(name="Ticket Org", slug="ticket-org")
    db_session.add(org)
    await db_session.flush()
    event = Event(
        organization_id=org.id,
        title="Ticketed Event",
        slug="ticketed-event",
        start_at=datetime.utcnow() + timedelta(days=5),
        status=EventStatus.PUBLISHED.value,
        is_published=True,
    )
    draft = Event(
        organization_id=org.id,
        title="Draft Event",
        slug="draft-ticketed-event",
        start_at=datetime.utcnow() + timedelta(days=5),
        status=EventStatus.DRAFT.value,
        is_published=False,
    )
    db_session.add_all([event, draft])
    await db_session.flush()

    available_type = TicketType(
        event_id=event.id, name="Regular", price=25, currency="EUR",
        quantity_total=100, quantity_sold=10, quantity_reserved=5, is_active=True,
    )
    sold_out_type = TicketType(
        event_id=event.id, name="Sold out", price=30, currency="EUR",
        quantity_total=10, quantity_sold=10, quantity_reserved=0, is_active=True,
    )
    inactive_type = TicketType(
        event_id=event.id, name="Hidden", price=15, currency="EUR",
        quantity_total=10, quantity_sold=0, quantity_reserved=0, is_active=False,
    )
    draft_type = TicketType(
        event_id=draft.id, name="Draft ticket", price=10, currency="EUR",
        quantity_total=10, quantity_sold=0, quantity_reserved=0, is_active=True,
    )
    db_session.add_all([available_type, sold_out_type, inactive_type, draft_type])
    await db_session.flush()
    db_session.add(TicketInventory(
        ticket_type_id=available_type.id, available=7, reserved=3, sold=90
    ))
    await db_session.commit()

    response = await client.get(f"/events/{event.id}/ticket-types")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload) == 1
    assert payload[0]["id"] == available_type.id
    assert payload[0]["available"] == 7
    assert payload[0]["price"] == "25.00"
    assert payload[0]["currency"] == "EUR"

    hidden = await client.get(f"/events/{draft.id}/ticket-types")
    assert hidden.status_code == 404
