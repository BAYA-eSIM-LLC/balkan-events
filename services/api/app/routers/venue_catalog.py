from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.database import get_db
from app.deps import require_role, get_current_user
from app.models.user import User, UserRole
from app.models.location import Country, City
from app.models.venue import Venue
from app.models.audit import AuditLog
from app.balkan_venue_catalog import BALKAN_COUNTRIES, VENUE_CATALOG

router = APIRouter(prefix="/admin/venues/catalog", tags=["admin-venue-catalog"])
COUNTRY_BY_CODE = {item["code"]: item for item in BALKAN_COUNTRIES}

class CatalogImportRequest(BaseModel):
    venue_ids: List[str] = Field(min_length=1, max_length=100)

@router.get("", dependencies=[Depends(require_role(UserRole.ADMIN, UserRole.SUPERADMIN))])
async def get_venue_catalog(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Venue.name, Venue.city_id))
    imported = {(name.casefold(), city_id) for name, city_id in result.all()}
    city_rows = await db.execute(select(City.id, City.name, City.country_id))
    cities = {(name.casefold(), country_id): city_id for city_id, name, country_id in city_rows.all()}
    country_rows = await db.execute(select(Country.id, Country.iso_alpha2))
    countries = {code: country_id for country_id, code in country_rows.all()}

    rows = []
    for item in VENUE_CATALOG:
        country_id = countries.get(item["country"])
        city_id = cities.get((item["city"].casefold(), country_id)) if country_id else None
        is_imported = bool(city_id and (item["name"].casefold(), city_id) in imported)
        rows.append({**item, "country_name": COUNTRY_BY_CODE[item["country"]]["local"],
                     "is_imported": is_imported, "capacity": None,
                     "seating_plan_status": "not_provided"})
    return {"total": len(rows), "items": rows,
            "countries": [{"code": c["code"], "name": c["local"]} for c in BALKAN_COUNTRIES]}

@router.post("/import", dependencies=[Depends(require_role(UserRole.ADMIN, UserRole.SUPERADMIN))])
async def import_venue_catalog(data: CatalogImportRequest,
                              user: User = Depends(get_current_user),
                              db: AsyncSession = Depends(get_db)):
    selected = {item["id"]: item for item in VENUE_CATALOG if item["id"] in set(data.venue_ids)}
    if len(selected) != len(set(data.venue_ids)):
        raise HTTPException(status_code=400, detail="One or more catalog venue IDs are invalid")

    country_cache = {}
    city_cache = {}
    created = []
    skipped = []
    for item in selected.values():
        country_data = COUNTRY_BY_CODE[item["country"]]
        country = country_cache.get(item["country"])
        if country is None:
            country = (await db.execute(select(Country).where(Country.iso_alpha2 == item["country"]))).scalar_one_or_none()
            if country is None:
                country = Country(iso_alpha2=country_data["code"], iso_alpha3=country_data["alpha3"],
                                  name_en=country_data["name"], name_local=country_data["local"],
                                  currency_code=country_data["currency"], is_active=True)
                db.add(country)
                await db.flush()
            country_cache[item["country"]] = country

        city_key = (item["country"], item["city"].casefold())
        city = city_cache.get(city_key)
        if city is None:
            city = (await db.execute(select(City).where(
                City.country_id == country.id, func.lower(City.name) == item["city"].casefold()
            ))).scalar_one_or_none()
            if city is None:
                city = City(country_id=country.id, name=item["city"],
                            timezone=country_data["timezone"], is_active=True)
                db.add(city)
                await db.flush()
            city_cache[city_key] = city

        existing = (await db.execute(select(Venue).where(
            func.lower(Venue.name) == item["name"].casefold(), Venue.city_id == city.id
        ))).scalar_one_or_none()
        if existing:
            skipped.append(item["id"])
            continue

        venue = Venue(name=item["name"], country_id=country.id, city_id=city.id,
                      venue_type=item["type"], timezone=country_data["timezone"],
                      is_active=True)
        db.add(venue)
        await db.flush()
        db.add(AuditLog(user_id=user.id, action="venue_catalog_imported",
                        entity_type="Venue", entity_id=venue.id))
        created.append({"id": venue.id, "catalog_id": item["id"], "name": venue.name,
                        "city": item["city"], "country": country_data["local"]})

    await db.commit()
    return {"created": created, "created_count": len(created),
            "skipped_count": len(skipped), "skipped": skipped,
            "message": "Imported venues are saved as draft catalog records. Verify address, capacity and seating plan before assigning to an event."}
