# Admin MFA API rollout checklist

Status: isolated implementation branch only. Not deployed.
Branch: `feat/admin-mfa-api`
Date: 2026-12-02

## Implemented in this branch

- Dedicated `/admin/auth/enroll/start`, `/admin/auth/enroll/verify`, and `/admin/auth/login` endpoints.
- TOTP secret encryption at rest using a dedicated Fernet key.
- TOTP verification is enforced by the API before issuing Admin access and refresh tokens.
- A compare-and-set on the last accepted TOTP time-step prevents reuse of the same code, including concurrent requests.
- The existing `/auth/login` endpoint rejects Admin-role accounts; non-admin login behavior is unchanged.
- Refresh-token rows record whether the session was issued after MFA. Legacy password-only Admin refresh tokens are rejected after the migration.
- Failed Admin authentication attempts are tracked in PostgreSQL and limited to 8 per 15-minute window per normalized email and client IP pair.
- Admin login UI supports MFA enrollment and code entry.

## Required configuration

Before deploying this API version to any environment, configure `ADMIN_MFA_ENCRYPTION_KEY` as a secret. Generate a unique key in a secure environment:

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

Do not commit the generated key, print it into logs, or reuse the JWT `SECRET_KEY`. Back it up securely: losing it makes stored MFA secrets undecryptable and requires an administrator MFA reset process.

The current production Compose configuration does not declare this variable. Do not deploy the API migration until the secret is installed in the API runtime environment and verified without revealing its value.

## Important limitations before production approval

- No recovery codes or self-service lost-device recovery flow yet.
- No audited Super Admin MFA reset endpoint yet.
- Rate limiting currently keys by normalized email plus the direct client IP. Behind a reverse proxy, confirm the API's observed client IP and trusted proxy configuration; do not blindly trust user-supplied forwarded headers.
- MFA enrollment secret is displayed once to the Admin browser. Production UI should add a deliberate confirmation/backup warning before enabling MFA.
- Admin tokens still use the existing browser `localStorage` mechanism. This remains an XSS exposure; a Secure, HttpOnly, SameSite cookie/BFF migration with CSRF protection is a separate required security decision.
- Shared API CORS still uses the existing broad configuration and must be replaced with an explicit environment-specific allowlist before production approval.
- Existing Admin access tokens remain valid until expiry after deployment. Admin refresh tokens issued before MFA are marked unverified by the migration and cannot refresh; coordinate a controlled Admin re-login after MFA enrollment.

## Validation required

1. Run Alembic upgrade and downgrade against a disposable PostgreSQL database.
2. Run the full backend test suite, including `test_admin_auth_mfa.py`.
3. Run Admin TypeScript and production build.
4. Verify normal USER and ORGANIZER login, refresh, and logout remain unchanged.
5. Verify Admin password-only login and legacy Admin refresh are rejected.
6. Verify MFA enrollment, valid login, invalid code, replay, inactive account, and rate limiting.
7. Test with multiple API workers to confirm PostgreSQL-backed rate limiting and TOTP replay prevention.
8. Stage on a separate hostname and disposable database before any production migration.

## Production guardrails

- Do not run the migration on production from this branch.
- Do not deploy the API or Admin UI from this branch yet.
- Do not change the public website, Stripe, production database, or existing API deployment as part of this development work.
- Keep PR #78 Draft until this branch is reviewed, tested, and integrated under a separate release plan.
