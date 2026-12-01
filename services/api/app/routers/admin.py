from fastapi import APIRouter, Depends
from app.deps import require_role
from app.models.user import User, UserRole

router = APIRouter(prefix="/admin", tags=["admin"])

# Allow entry to the admin workspace for each explicitly defined admin role.
# Individual admin APIs continue enforcing their own narrower permissions.
@router.get("/me")
async def me(user: User = Depends(require_role(
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
    UserRole.EVENT_MODERATOR,
    UserRole.ORGANIZER_REVIEWER,
    UserRole.FINANCE_ADMIN,
    UserRole.SUPPORT_ADMIN,
    UserRole.SECURITY_ADMIN,
))):
    return {"id": user.id, "email": user.email, "role": user.role}
