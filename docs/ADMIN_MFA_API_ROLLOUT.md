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
- Enrollment creates ten one-time 128-bit recovery codes; only SHA-256 hashes are stored and each code is atomically consumed once.
- Admin login UI displays recovery codes once and supports recovery-code login.
- Every Admin API request requires an MFA-proven access token and an active MFA credential; resetting MFA invalidates existing Admin access tokens.
- Super Admin MFA reset requires a fresh one-time TOTP step-up code, a reason, writes an audit-log entry, removes the target credential and recovery codes, and revokes the target refresh sessions.

## Admin BFF runtime configuration

The Admin Next.js server now requires an explicit `ADMIN_API_URL` environment variable. The BFF deliberately returns HTTP 503 when it is absent; it does not fall back to a hard-coded production API URL or a build-time public variable. Configure it only in the Admin server runtime:
- Production Admin container: `https://balkanevents.org/api`
- Staging Admin container: the matching staging API base URL, never production by default

The dedicated Admin deployment workflow must pass the `ADMIN_API_URL` repository secret at container runtime. Keep the secret/environment value aligned with the target environment and verify it before any deployment.

## Required configuration

Before deploying this API version to any environment, configure `ADMIN_MFA_ENCRYPTION_KEY` as a secret. Generate a unique key in a secure environment:

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

Do not commit the generated key, print it into logs, or reuse the JWT `SECRET_KEY`. Back it up securely: losing it makes stored MFA secrets undecryptable and requires an administrator MFA reset process.

The current production Compose configuration does not declare this variable. Do not deploy the API migration until the secret is installed in the API runtime environment and verified without revealing its value.


### Staging CORS configuration

The Admin frontend is intended to run at `https://admin.balkanevents.org` and calls the shared API at `https://balkanevents.org/api`. The public storefront origin is `https://balkanevents.org`. For a staging deployment, use the exact staging hostnames confirmed by the infrastructure owner; do not copy production origins blindly. Set `CORS_ORIGINS` as a comma-separated list of exact scheme + host + optional port origins (no paths), including every browser client that must call the API. Example for the known production browser origins only:

```env
CORS_ORIGINS=https://balkanevents.org,https://admin.balkanevents.org
```

This example is documentation, not an instruction to change the live API environment. Confirm the full client inventory and test CORS preflight from each hostname before using an allowlist in any environment.

## Dedicated-server and staging status

The dedicated host `2.29.199.6` has previously been inspected read-only. The existing `admin.balkanevents.org` virtual host currently serves the storefront through the `live_web` upstream; it is not yet routed to the standalone Admin container. A separate test stack exists on that host, but this does not by itself prove that an isolated Admin staging hostname, TLS route, API endpoint, and disposable data set are ready.

Do not use the production-only Admin deployment workflow as a staging workflow. It is restricted to approved `main` releases and the dedicated host. Before any staging test:
- Confirm a separate staging hostname and its DNS/TLS configuration; do not repoint `admin.balkanevents.org` while it still serves the existing storefront.
- Confirm a staging API base URL and disposable database/data set. Never use production API/data by accident.
- Confirm the staging Admin container has its own `ADMIN_API_URL`, `ADMIN_MFA_ENCRYPTION_KEY`, and secrets, separate from production.
- Verify the staging Nginx vhost and Docker network route without changing the existing Admin/storefront vhost.
- Run login, first-time MFA enrollment, TOTP, recovery-code, refresh/rotation, logout, CSRF rejection, role-based module access, and browser-console/network checks.

The feature branch now contains MFA and the Admin BFF cookie-session implementation. The earlier live-server security observations below describe the pre-feature deployment/current production state, not a claim that the new MFA/BFF code is already deployed or active.

## Important limitations before production approval

- Recovery codes are one-time emergency login credentials; users must store them securely. There is no self-service MFA reset. A different Super Admin must perform the audited reset.
- Rate limiting currently keys by normalized email plus the direct client IP. Behind a reverse proxy, confirm the API's observed client IP and trusted proxy configuration; do not blindly trust user-supplied forwarded headers.
- MFA enrollment secret is displayed once to the Admin browser. Recovery codes are displayed once after enrollment; the administrator must store them securely before proceeding.
- Admin browser sessions on this feature branch are routed through a same-origin Next.js BFF. Access and refresh tokens are stored in `HttpOnly`, `SameSite=Strict` cookies; mutating authenticated requests require a matching CSRF cookie/header pair and same-origin `Origin`. JavaScript no longer reads or stores Admin bearer tokens. This implementation is new and must pass Admin TypeScript/build plus staging browser tests (login, MFA enrollment, recovery-code login, token refresh/rotation, logout, CSRF rejection, and expired-session handling) before approval.
- The Admin BFF requires the server-side `ADMIN_API_URL` to point to the API base (for example `https://balkanevents.org/api` in production, or the matching staging API base in staging). It does not use `NEXT_PUBLIC_API_URL` as a fallback. Missing configuration fails closed with HTTP 503. Never point staging at production unintentionally.
- Shared API CORS is now configurable through `CORS_ORIGINS` (comma-separated exact origins). For backwards compatibility the code default remains `*`; production and staging must explicitly set the complete allowlist before approval. Include every legitimate public web, Admin, mobile-webview, and other client origin required by the deployment. Do not guess or narrow the list before inventorying clients; test preflight and authentication from each allowed origin. The wildcard default is not production security approval.
- Legacy Admin access tokens without the MFA claim are rejected. Admin access tokens are also rejected immediately if the active MFA credential is removed. Admin refresh tokens issued before MFA are marked unverified by the migration and cannot refresh; coordinate a controlled Admin re-login after MFA enrollment.

## Validation required

1. Run Alembic upgrade through revision 011 and downgrade to 009, then re-upgrade, against a disposable PostgreSQL database.
2. Run the full backend test suite, including `test_admin_auth_mfa.py`.
3. Run Admin TypeScript and production build.
4. Verify normal USER and ORGANIZER login, refresh, and logout remain unchanged.
5. Verify Admin password-only login and legacy Admin refresh are rejected.
6. Verify MFA enrollment, recovery-code display and one-time consumption, valid login, invalid code, TOTP replay, inactive account, and rate limiting.
7. Verify Super Admin step-up reset, audit-log record, refresh-token revocation, and immediate rejection of the target Admin access token.
8. Test with multiple API workers to confirm PostgreSQL-backed rate limiting, TOTP replay prevention, and one-time recovery-code consumption.
9. Validate `CORS_ORIGINS` parsing and preflight behavior with the exact staging origins.
10. Verify the Admin BFF uses `ADMIN_API_URL` for the intended environment and does not expose access or refresh tokens in browser responses.
11. Confirm missing `ADMIN_API_URL` fails closed with HTTP 503 and the staging value points only to the staging API.
12. Test Admin cookie flags, same-origin checks, CSRF rejection, token refresh/rotation, and logout in a real browser on the staging hostname.
13. Stage on a separate hostname and disposable database before any production migration.

## Production guardrails

- Do not run the migration on production from this branch.
- Do not deploy the API or Admin UI from this branch yet.
- Do not change the public website, Stripe, production database, or existing API deployment as part of this development work.
- Keep PR #78 Draft until this branch is reviewed, tested, and integrated under a separate release plan.
