# BALKAN EVENTS Admin MFA Implementation Plan

Status: design proposal only — not implemented and not enabled in production.
Date: 2026-12-02

## Goals and non-goals

- Require a second factor for privileged Admin accounts without changing the sign-in flow for ordinary public users.
- Keep the existing public `POST /auth/login`, refresh, and logout contract unchanged for non-admin accounts.
- Do not deploy a database migration or change the shared production API until the isolated implementation has tests, review, backup/rollback planning, and explicit release approval.
- Do not treat a frontend-only OTP screen as MFA. The API must enforce the second factor before issuing an Admin access token.

## Proposed flow

1. Admin submits email and password to a dedicated Admin authentication endpoint, e.g. `POST /admin/auth/login`.
2. API verifies password and active status using the existing user record.
3. If the account is an Admin role, API creates a short-lived, single-use MFA challenge (not an access token) and returns only the challenge identifier and expiry.
4. Admin enters a TOTP code from an authenticator app. API validates it server-side and atomically consumes the challenge.
5. Only after successful MFA does the API issue the normal short-lived access token and rotating refresh token.
6. The existing `/auth/login` behavior remains unchanged for non-admin users. Admin UI must not call it as a fallback.

## Data and cryptographic handling

- Store a per-admin TOTP secret encrypted at rest using a dedicated secret-encryption key from deployment secrets, not the JWT signing key.
- Store recovery codes only as salted/hashed values; display each code once at enrollment.
- Store MFA challenges as hashed, single-use records with a short expiry (e.g. 5 minutes), attempt counter, and consumed timestamp.
- Enforce a small maximum verification-attempt count and invalidate a challenge on exhaustion.
- Never log passwords, TOTP codes, recovery codes, raw refresh tokens, or TOTP secrets.
- Require re-authentication before MFA enrollment, reset, or recovery-code regeneration.
- Provide a controlled recovery procedure for lost devices, with audit logging and Super Admin-only authorization; avoid silent MFA bypass.

## Rate limiting and abuse controls

- Rate-limit Admin password and MFA verification endpoints independently by source IP and normalized account identifier.
- Use a shared Redis-backed limiter or a trusted edge proxy limiter; do not rely on browser-side throttling.
- Return generic authentication errors to avoid account enumeration.
- Add progressive cooldown/temporary lockout and audit events for repeated failures.
- Ensure proxy headers used for client IP are trusted only from the known gateway.

## Session handling

- MFA must be completed before any Admin access or refresh token is issued.
- Keep access-token lifetime short and rotate refresh tokens.
- Follow-up hardening: migrate Admin session tokens out of `localStorage` into Secure, HttpOnly, SameSite cookies via an Admin-origin backend/BFF. This requires CSRF protection and a separate compatibility review; it is not part of the first MFA change.
- Add a visible session-expiry and logout flow. Revoke refresh sessions on password reset, account disablement, and MFA reset.

## Required test matrix

- Public user login/register/refresh/logout behavior remains unchanged.
- Admin password success without MFA never returns Admin access or refresh tokens.
- Admin password failure returns generic failure and creates no valid challenge.
- Valid TOTP succeeds exactly once; replayed code/challenge fails.
- Expired challenge, malformed code, too many attempts, disabled user, revoked session, and recovery-code reuse all fail.
- Role downgrade/deactivation invalidates outstanding Admin sessions.
- Rate limits work across multiple API workers.
- Audit records are created without secrets.
- Migration upgrade/downgrade and backup restore are tested against a disposable database.

## Release sequence

1. Implement in an isolated feature branch with migration, API endpoints, Admin UI, tests, and no production deployment.
2. Run backend, Admin frontend, migration, and security tests in CI.
3. Review the migration and compatibility impact; verify public user auth regression tests.
4. Deploy to a disposable/staging database and a non-production Admin hostname.
5. Test enrollment, recovery, logout, lockout, and rollback end-to-end.
6. Only after explicit approval, schedule a production migration and Admin release with a database backup and rollback window.

## Current decision

This file is a design plan only. No MFA endpoint, schema migration, package dependency, or production configuration has been changed by this plan. Production cutover remains blocked until the plan is implemented and tested, or an explicit risk-acceptance decision is made by the owner.
