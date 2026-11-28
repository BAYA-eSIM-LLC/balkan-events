import pytest
from app.models.user import User, UserRole
from app.security import create_access_token, hash_password

def headers(user):
    token = create_access_token({"sub": str(user.id)})
    return {"Authorization": f"Bearer {token}"}

@pytest.mark.asyncio
async def test_venue_catalog_requires_admin(client, db_session):
    user = User(email="venue-catalog-user@test.com", password_hash=hash_password("test123"),
                role=UserRole.USER.value, is_active=True, is_verified=True)
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    response = await client.get("/admin/venues/catalog", headers=headers(user))
    assert response.status_code == 403

@pytest.mark.asyncio
async def test_venue_catalog_import_is_idempotent(client, db_session):
    admin = User(email="venue-catalog-admin@test.com", password_hash=hash_password("test123"),
                 role=UserRole.ADMIN.value, is_active=True, is_verified=True)
    db_session.add(admin)
    await db_session.commit()
    await db_session.refresh(admin)

    response = await client.get("/admin/venues/catalog", headers=headers(admin))
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 30
    assert any(item["id"] == "ba-tuzla-bkc" for item in data["items"])

    payload = {"venue_ids": ["ba-tuzla-bkc"]}
    first = await client.post("/admin/venues/catalog/import", json=payload, headers=headers(admin))
    assert first.status_code == 200
    assert first.json()["created_count"] == 1

    second = await client.post("/admin/venues/catalog/import", json=payload, headers=headers(admin))
    assert second.status_code == 200
    assert second.json()["created_count"] == 0
    assert second.json()["skipped_count"] == 1
