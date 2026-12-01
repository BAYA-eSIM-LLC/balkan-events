# BALKAN EVENTS Admin App

Separate Next.js application for the BALKAN EVENTS Control Center.

- App path: `apps/admin`
- Intended host: `admin.balkanevents.org`
- Default API origin: `https://balkanevents.org/api`
- Admin authentication uses the existing API login, refresh, MFA and `/admin/me` authorization endpoints.
- This application does not own a database and does not duplicate event, user, order or ticket data.

## Local development

```bash
cd apps/admin
npm install
NEXT_PUBLIC_API_URL=https://balkanevents.org/api npm run dev
```

See [the dedicated server deployment guide](../../docs/ADMIN_DEDICATED_SERVER_DEPLOYMENT.md) for required GitHub secrets, DNS/TLS prerequisites, reverse proxy configuration, acceptance checks and rollback. The manual workflow is `.github/workflows/deploy-hetzner-admin.yml`.

## Production deployment

Build with `apps/admin/Dockerfile.prod`. Do not deploy until the second Hetzner server has a verified SSH identity, DNS for `admin.balkanevents.org`, TLS, reverse proxy and a network path to the existing API. Deployment must use separate ADMIN_DEPLOY_HOST, ADMIN_DEPLOY_USER and ADMIN_DEPLOY_KEY secrets; never reuse the public-web deployment target implicitly.
