"""Apple Wallet and Google Wallet passes for paid BALKAN EVENTS tickets."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.deps import get_current_user
from app.models.user import User
from app.models.ticket import Ticket, TicketType
from app.models.event import Event
from app.models.order import Order, OrderItem
from datetime import datetime, timezone
from pathlib import Path
from io import BytesIO
import os
import json
import hashlib
import zipfile
import re

router = APIRouter(prefix="/wallets", tags=["wallets"])


def _configured_value(name: str) -> str:
    """Read a PEM/JSON value directly or from a configured file path."""
    value = os.getenv(name, "").strip()
    if not value:
        return ""
    if value.startswith("-----BEGIN") or value.startswith("{"):
        return value
    path = Path(value)
    if path.is_file():
        return path.read_text(encoding="utf-8")
    return value


def _apple_configured() -> bool:
    return all(_configured_value(k) for k in (
        "APPLE_PASS_CERT", "APPLE_PASS_KEY", "APPLE_TEAM_ID",
        "APPLE_PASS_TYPE_ID", "APPLE_WWDR_CERT"
    ))


def _google_credentials() -> dict:
    raw = _configured_value("GOOGLE_WALLET_SERVICE_ACCOUNT")
    if not raw:
        return {}
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except (ValueError, TypeError):
        return {}


def _google_configured() -> bool:
    return bool(
        os.getenv("GOOGLE_WALLET_ISSUER_ID")
        and os.getenv("GOOGLE_WALLET_CLASS_ID")
        and _google_credentials().get("client_email")
        and _google_credentials().get("private_key")
    )


async def _owned_ticket(ticket_id: int, user: User, db: AsyncSession) -> tuple:
    ticket = await db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    item = await db.get(OrderItem, ticket.order_item_id) if ticket.order_item_id else None
    if not item:
        raise HTTPException(403, "Not owner")
    order = await db.get(Order, item.order_id)
    if not order or order.user_id != user.id:
        raise HTTPException(403, "Not owner")
    if order.status == "refunded":
        raise HTTPException(400, "Refunded ticket cannot be added to wallet")
    if order.status != "paid":
        raise HTTPException(400, "Only paid tickets can be added to wallet")
    if ticket.is_used:
        raise HTTPException(400, "Used ticket cannot be added to wallet")
    ticket_type = await db.get(TicketType, ticket.ticket_type_id)
    event = await db.get(Event, ticket_type.event_id) if ticket_type else None
    return ticket, order, ticket_type, event


def _event_start(event) -> str:
    if not event or not event.start_at:
        return ""
    value = event.start_at
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.isoformat()


def _apple_pass_bytes(ticket, order, ticket_type, event, user) -> bytes:
    try:
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.serialization import pkcs7
        from PIL import Image, ImageDraw
    except ImportError as exc:
        raise HTTPException(503, "Wallet pass dependencies are not installed") from exc

    cert_pem = _configured_value("APPLE_PASS_CERT").encode()
    key_pem = _configured_value("APPLE_PASS_KEY").encode()
    wwdr_pem = _configured_value("APPLE_WWDR_CERT").encode()
    try:
        certificate = x509.load_pem_x509_certificate(cert_pem)
        wwdr = x509.load_pem_x509_certificate(wwdr_pem)
        private_key = serialization.load_pem_private_key(
            key_pem, password=os.getenv("APPLE_PASS_KEY_PASSWORD", "").encode() or None
        )
    except Exception as exc:
        raise HTTPException(503, "Apple Wallet certificate or private key is invalid") from exc

    pass_type_id = os.getenv("APPLE_PASS_TYPE_ID", "")
    team_id = os.getenv("APPLE_TEAM_ID", "")
    if not pass_type_id or not team_id:
        raise HTTPException(503, "Apple Wallet Pass Type ID or Team ID is missing")

    event_title = event.title if event else "BALKAN EVENTS"
    qr_value = ticket.qr_data or f"BE:{ticket.code}:{order.id}"
    date_value = event.start_at.strftime("%d.%m.%Y %H:%M") if event and event.start_at else "Datum nije dostupan"
    pass_json = {
        "formatVersion": 1,
        "passTypeIdentifier": pass_type_id,
        "serialNumber": ticket.code,
        "teamIdentifier": team_id,
        "organizationName": "BALKAN EVENTS",
        "description": event_title,
        "logoText": "BALKAN EVENTS",
        "foregroundColor": "rgb(255,255,255)",
        "backgroundColor": "rgb(29,24,43)",
        "labelColor": "rgb(232,166,112)",
        "barcode": {"message": qr_value, "format": "PKBarcodeFormatQR", "messageEncoding": "iso-8859-1"},
        "barcodes": [{"message": qr_value, "format": "PKBarcodeFormatQR", "messageEncoding": "iso-8859-1"}],
        "eventTicket": {
            "primaryFields": [{"key": "event", "label": "DOGAĐAJ", "value": event_title}],
            "secondaryFields": [
                {"key": "date", "label": "DATUM", "value": date_value},
                {"key": "type", "label": "KATEGORIJA", "value": ticket_type.name if ticket_type else "Ulaznica"}
            ],
            "auxiliaryFields": [
                {"key": "holder", "label": "KUPAC", "value": user.full_name or user.email},
                {"key": "reference", "label": "NARUDŽBA", "value": order.reference or ""}
            ]
        }
    }
    if event and event.venue_name:
        pass_json["eventTicket"]["backFields"] = [
            {"key": "venue", "label": "LOKACIJA", "value": event.venue_name},
            {"key": "ticket", "label": "BROJ ULAZNICE", "value": ticket.code}
        ]

    files = {"pass.json": json.dumps(pass_json, ensure_ascii=False, separators=(",", ":")).encode("utf-8")}
    # Wallet requires icon assets. Generate a simple branded icon locally for this pass.
    for size, filename in ((29, "icon.png"), (58, "icon@2x.png"), (87, "icon@3x.png")):
        icon = Image.new("RGBA", (size, size), (29, 24, 43, 255))
        draw = ImageDraw.Draw(icon)
        inset = max(2, size // 9)
        draw.rounded_rectangle((inset, inset, size-inset, size-inset), radius=max(3, size//5), outline=(232,166,112,255), width=max(1,size//18))
        draw.text((size//2, size//2), "B", fill=(255,255,255,255), anchor="mm")
        buf = BytesIO()
        icon.save(buf, format="PNG")
        files[filename] = buf.getvalue()

    manifest = {name: hashlib.sha1(data).hexdigest() for name, data in files.items()}
    manifest_bytes = json.dumps(manifest, separators=(",", ":")).encode("utf-8")
    files["manifest.json"] = manifest_bytes
    try:
        signature = (
            pkcs7.PKCS7SignatureBuilder()
            .set_data(manifest_bytes)
            .add_signer(certificate, private_key, hashes.SHA1())
            .add_certificate(wwdr)
            .sign(serialization.Encoding.DER, [pkcs7.PKCS7Options.DetachedSignature, pkcs7.PKCS7Options.Binary])
        )
    except Exception as exc:
        raise HTTPException(503, "Apple Wallet pass signing failed; verify Pass Type certificate and private key") from exc
    files["signature"] = signature

    output = BytesIO()
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, data in files.items():
            archive.writestr(name, data)
    return output.getvalue()


def _google_save_url(ticket, order, ticket_type, event, user) -> str:
    from jose import jwt
    credentials = _google_credentials()
    issuer_id = os.getenv("GOOGLE_WALLET_ISSUER_ID", "").strip()
    class_id = os.getenv("GOOGLE_WALLET_CLASS_ID", "").strip()
    if not issuer_id or not class_id:
        raise HTTPException(503, "Google Wallet issuer or event ticket class is not configured")
    if "." not in class_id:
        class_id = f"{issuer_id}.{class_id}"
    object_suffix = re.sub(r"[^A-Za-z0-9._-]", "_", ticket.code)
    object_id = f"{issuer_id}.{object_suffix}"
    start = _event_start(event)
    event_title = event.title if event else "BALKAN EVENTS"
    qr_value = ticket.qr_data or f"BE:{ticket.code}:{order.id}"
    obj = {
        "id": object_id,
        "classId": class_id,
        "state": "ACTIVE",
        "ticketHolderName": user.full_name or user.email,
        "ticketNumber": ticket.code,
        "barcode": {"type": "QR_CODE", "value": qr_value, "alternateText": ticket.code},
        "eventName": {"defaultValue": {"language": "bs", "value": event_title}},
        "venue": {"name": event.venue_name if event and event.venue_name else "Lokacija događaja"},
        "linksModuleData": {"uris": [{"uri": f"https://balkanevents.org/ticket/{ticket.code}", "description": "Digitalna ulaznica"}]},
    }
    if start:
        obj["dateTime"] = {"start": start}
    payload = {
        "iss": credentials["client_email"],
        "aud": "google",
        "typ": "savetowallet",
        "iat": int(datetime.now(timezone.utc).timestamp()),
        "payload": {"eventTicketObjects": [obj]},
    }
    try:
        token = jwt.encode(payload, credentials["private_key"], algorithm="RS256")
    except Exception as exc:
        raise HTTPException(503, "Google Wallet JWT signing failed; verify service account key") from exc
    return f"https://pay.google.com/gp/v/save/{token}"


@router.get("/status")
async def wallet_status():
    return {
        "apple": {"configured": _apple_configured(), "status": "READY" if _apple_configured() else "BLOCKED"},
        "google": {"configured": _google_configured(), "status": "READY" if _google_configured() else "BLOCKED"},
    }


@router.get("/apple/{ticket_id}.pkpass")
async def apple_pass(ticket_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if not _apple_configured():
        raise HTTPException(503, "Apple Wallet is not configured: Pass Type certificate and keys are required")
    ticket, order, ticket_type, event = await _owned_ticket(ticket_id, user, db)
    content = _apple_pass_bytes(ticket, order, ticket_type, event, user)
    return Response(
        content=content,
        media_type="application/vnd.apple.pkpass",
        headers={"Content-Disposition": f'attachment; filename="balkan-events-{ticket.code}.pkpass"'}
    )


@router.get("/google/{ticket_id}/save-url")
async def google_save_url(ticket_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if not _google_configured():
        raise HTTPException(503, "Google Wallet is not configured: issuer and service account credentials are required")
    ticket, order, ticket_type, event = await _owned_ticket(ticket_id, user, db)
    return {"save_url": _google_save_url(ticket, order, ticket_type, event, user)}
