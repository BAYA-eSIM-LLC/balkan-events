# BALKAN EVENTS Admin deployment checklist

The Admin Control Center is a separate Next.js application in `apps/admin`.
Its intended hostname is `admin.balkanevents.org`. The public storefront remains
in `apps/web`; the Admin app calls the existing API at
`https://balkanevents.org/api`.

## Required before any production deployment

- [ ] Confirm the exact Hetzner server ID/IP that is intended to host the Admin app.
- [ ] Confirm SSH access and the deployment user's Docker permissions on that server.
- [ ] Confirm the DNS A/AAAA record for `admin.balkanevents.org` points to that server.
- [ ] Confirm TLS certificate coverage for `admin.balkanevents.org`.
- [ ] Confirm Docker network `balkan-admin-gateway_admin_net` exists and is shared with gateway Nginx.
- [ ] Configure the admin TLS vhost to proxy to `http://balkan-events-admin:3000` (not container-local `127.0.0.1`).
- [ ] Verify the Admin host can reach the existing public API over HTTPS.
- [ ] Add dedicated GitHub repository secrets `ADMIN_DEPLOY_HOST`, `ADMIN_DEPLOY_USER`, `ADMIN_DEPLOY_KEY`, verified `ADMIN_DEPLOY_FINGERPRINT`, and explicit runtime `ADMIN_API_URL` for the intended environment.
- [ ] Verify the deployment workflow uses only these dedicated Admin secrets and never the public web/API `DEPLOY_*` target.
- [ ] Run the Admin app CI (TypeScript and Next.js production build) on the exact release commit.
- [ ] Perform smoke tests for login, MFA, /admin/me, role-specific navigation, logout, and each API-backed admin module.

## Safety boundaries

- Do not point the public website hostname at this app.
- Do not recreate or migrate the production database.
- Do not deploy or restart the API, PostgreSQL, Redis, Stripe, or public web services as part of the Admin release.
- Do not assume a GitHub Actions secret value from its name: GitHub does not reveal stored secret values after creation.
- Do not deploy until the target server and hostname routing have been independently verified.

## Current status

The repository contains the separate Admin app and its dedicated build workflow.
Production server identity, DNS/TLS, reverse-proxy routing, and dedicated Admin
deployment credentials are not verified by this repository change. No production
deployment has been performed.
