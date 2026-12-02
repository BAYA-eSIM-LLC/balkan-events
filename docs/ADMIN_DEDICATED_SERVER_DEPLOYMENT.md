# Dedicated Admin App Deployment

## Target architecture

- App: `apps/admin`
- Intended production Admin host after approval: `admin.balkanevents.org`.
- Staging host: use a separate hostname such as `admin-staging.balkanevents.org`; do not repoint `admin.balkanevents.org` during staging because it currently serves the storefront.
- Dedicated Hetzner target: `2.29.199.6` (BALKAN-EVENTS-DEV; configure `ADMIN_DEPLOY_HOST` with this value after confirming the SSH host key)
- Container: `balkan-events-admin`
- Docker network: `balkan-admin-gateway_admin_net` (shared with the existing gateway Nginx container)
- Container DNS alias: `balkan-events-admin:3000`
- Local bind for host-only health checks: `127.0.0.1:3100 -> container:3000`
- API: `https://balkanevents.org/api`
- Authentication and data remain in the existing API/database. The Admin app has no database of its own.

## Live server inspection (2026-12-02)

Read-only checks on the dedicated host confirmed:

- Hostname resolves to `2.29.199.6`; the server reports the expected dedicated-host IP.
- Docker is available and the shared network `balkan-admin-gateway_admin_net` exists.
- The gateway container `balkan-admin-gateway-nginx-1` is attached to that network.
- `admin.balkanevents.org` resolves to `2.29.199.6` and HTTPS returns HTTP 200 with a valid TLS verification result.
- The current response title is the public storefront title, not the standalone Admin login title.
- The active Admin virtual host currently proxies its root location to `http://live_web`; it has not yet been switched to `http://balkan-events-admin:3000`.
- An existing test stack is present (`balkan-admin-test-web-1`, `balkan-admin-test-api-1`, `balkan-admin-test-postgres-1`, and `balkan-admin-test-redis-1`). Its web container is bound to host loopback port 13000 and is attached to the gateway network.

These observations are read-only and do not authorize changing the gateway, test stack, public web, API, database, Redis, or Stripe. **Deployment is not ready yet.** Before public Admin cutover, independently verify the SSH host fingerprint in Hetzner Console, confirm the deployment user and repository secrets, and plan a narrowly scoped change to the existing `admin.balkanevents.org` virtual host only. Preserve the public `balkanevents.org` virtual host and all existing test containers. After the Admin container is healthy, change only the Admin vhost root proxy to `http://balkan-events-admin:3000`, run `nginx -t`, then reload the gateway Nginx container and verify the Admin login page and public storefront separately. Do not point the Admin vhost at `127.0.0.1:3100` from inside Nginx; that loopback belongs to the host, not the Nginx container.

## Admin authentication security review (2026-12-02)

The current production Admin deployment uses the shared production API. The feature branches add MFA and BFF session handling, but those changes are not active until their coordinated API and Admin releases are approved and deployed. The existing production Admin frontend currently authenticates through the shared production API:

- `POST /auth/login` issues access and refresh tokens after password verification.
- `GET /admin/me` verifies that the authenticated account has one of the configured Admin roles.
- The shared API's current-user dependency rejects inactive accounts.
- Refresh tokens are rotated and logout revokes the supplied refresh token.

**Production security gaps identified in the reviewed code:**

1. No MFA/2FA challenge or verification flow is implemented in the current login endpoint or Admin login page.
2. No login rate limiting or account lockout is visible in the reviewed authentication router.
3. Admin tokens are stored in browser `localStorage`, increasing exposure if an XSS vulnerability occurs.
4. The shared API CORS middleware is configured broadly (`allow_origins=["*"]`, credentials enabled); this is existing shared-API configuration and was not changed as part of the Admin work.

These findings do not prove an exploitable vulnerability by themselves, but they mean the Admin app must not be represented as having MFA or hardened login protection. **Do not treat production Admin cutover as security-approved until an explicit mitigation decision is made.** Preferred follow-up is to design MFA and login rate limiting with tests and a migration plan, while preserving compatibility for public users; do not make an unreviewed change to the shared production authentication flow. Consider an HttpOnly, Secure, SameSite cookie session design for the Admin origin as a separate security improvement.

## Required GitHub Actions secrets

Configure these repository secrets before running the manual workflow:

- `ADMIN_DEPLOY_HOST`: `2.29.199.6` (dedicated BALKAN-EVENTS-DEV server)
- `ADMIN_DEPLOY_USER`: SSH deployment user on that server
- `ADMIN_DEPLOY_KEY`: private SSH key for that user
- `ADMIN_DEPLOY_FINGERPRINT`: verified SHA256 fingerprint of the server's SSH host key (Ed25519)
- `ADMIN_API_URL`: explicit server-side API base URL, e.g. `https://balkanevents.org/api` for production; use the separate staging API URL for staging, never point staging at production by accident

Do not copy the public web/API `DEPLOY_*` secrets unless the infrastructure owner confirms that the same host is intentionally used. Do not place secrets in repository variables or source files.

## Server prerequisites

1. Use the dedicated BALKAN-EVENTS-DEV server at `2.29.199.6`, not the production web/API server at `2.29.195.181`. On the server, obtain the Ed25519 host-key fingerprint with `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub -E sha256`; independently confirm the host identity in the Hetzner console, then store the `SHA256:...` value as `ADMIN_DEPLOY_FINGERPRINT`. The workflow pins this fingerprint for both SCP and SSH.
2. Install Docker Engine and Docker Compose plugin; the workflow needs Docker access without interactive sudo.
3. Confirm inbound SSH is restricted to trusted sources.
4. Configure the existing `admin.balkanevents.org` DNS record to this server.
5. Confirm the existing gateway Docker network `balkan-admin-gateway_admin_net` exists. The deployment attaches the Admin container to this network with DNS alias `balkan-events-admin`. Since Nginx itself runs in a Docker container, do not proxy it to host `127.0.0.1:3100` (that loopback is inside the Nginx container).
6. Ensure the browser can reach `https://balkanevents.org/api`; the API currently has permissive CORS middleware, but verify the browser preflight/login flow from the admin hostname.
7. Ensure server firewall exposes only SSH and HTTPS publicly; port 3100 must remain loopback-only.

Example Nginx location inside the existing TLS server block:

```nginx
location / {
    proxy_pass http://balkan-events-admin:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Validate with `nginx -t` and reload Nginx only after confirming the hostname/server block is the intended admin vhost. Do not replace the public website's Nginx configuration.

## MFA API runtime configuration

The integrated Admin release requires the matching API release and database migrations. Before deploying that API release to any environment:

- Set `ADMIN_MFA_ENCRYPTION_KEY` in that environment's API runtime secret store. Generate a unique Fernet key with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`. Never commit the key, put it in a GitHub variable, print it in deployment logs, or reuse the production key in staging.
- Set `CORS_ORIGINS` to a comma-separated allowlist of the exact browser origins that directly call the API. Do not leave the wildcard default in a hardened production configuration. Determine the complete allowlist from the actual storefront origins before changing the shared API; do not guess or omit existing legitimate clients.
- Keep `ADMIN_API_URL` on the Admin app server-side only. For staging it must point to the staging API, never the production API.
- Apply Alembic migrations only to the target environment's database after a verified backup and staging rehearsal. The Admin app does not own or create a database.
- Confirm the API runtime actually receives the new variables after deployment. The Admin login must fail closed with a service-unavailable response if the MFA encryption key is absent or invalid; do not bypass MFA to make login work.

The production API workflow is manual-only. A merge or push to `main` must not trigger an API deployment. Production API deployment requires an explicit manual workflow dispatch from `main` after separate approval.

## Staging gate

The repository does not currently provide an isolated Admin staging deployment workflow or a staging API deployment workflow. The existing manual workflow is production-release-only: it requires `main`, targets `2.29.199.6`, and starts the Admin container. Do not use it for staging or while either PR remains Draft. Before staging, provision a separate staging hostname, TLS vhost, staging API runtime, disposable PostgreSQL database, and staging-only secrets. Confirm the staging Nginx route without changing the existing `admin.balkanevents.org` storefront vhost.

## Deploy

After the server prerequisites and all five secrets are verified (`ADMIN_DEPLOY_HOST`, `ADMIN_DEPLOY_USER`, `ADMIN_DEPLOY_KEY`, `ADMIN_DEPLOY_FINGERPRINT`, and `ADMIN_API_URL`), and after the approved release has been merged to protected `main`, run GitHub Actions → **Deploy BALKAN EVENTS Admin to dedicated Hetzner server** → Run workflow. The workflow rejects any ref other than `main` and rejects any deployment host other than `2.29.199.6`.

The workflow is manual only. It first verifies the gateway Docker network exists, then builds and replaces only the `balkan-events-admin` container, attaches it to that network with alias `balkan-events-admin`, and checks `/login` returns HTTP 200. It does not deploy the API or modify the database, Redis, Stripe or public website.

## Post-deploy acceptance checks

- Open `https://admin.balkanevents.org/login`; confirm valid TLS and login page.
- Sign in with an existing administrator account.
- Confirm a normal customer account is rejected and redirected away from admin.
- Confirm `/admin/me` returns the signed-in administrator and role.
- Check dashboard, users, organizations, events, orders, tickets, support, notes, audit and finance according to that role's permissions.
- Confirm logout clears the session and protected pages redirect to login.
- Check browser console/network for CORS, 401/403 and missing API routes.
- Confirm public website checkout and Stripe remain unaffected.

## Rollback

The workflow records the prior immutable container image ID at `~/balkan-admin-release/previous-image.txt` and tags it as `balkan-events-admin:previous` before building the new release. It builds each release under its commit SHA, so the previous image cannot be overwritten before rollback. If the new container is unhealthy, inspect `docker logs balkan-events-admin`, then start the previous image with the same container name and port mapping after removing the failed container. Do not roll back or restart the API/database as part of an admin-only rollback.
