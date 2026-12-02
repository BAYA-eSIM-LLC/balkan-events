# Isolated Admin UI smoke test

This overlay adds a separate Admin UI container to the already-existing disposable Admin test environment. It does not replace `balkan-admin-test-web-1`, and it does not edit the gateway Nginx configuration or any production service.

## Preconditions

On the dedicated test host (`2.29.199.6`), confirm all of these already exist:

- `balkan-admin-test-api-1` (the disposable test API)
- Docker network `balkan-admin-test_default`
- Docker network `balkan-admin-gateway_admin_net`
- Repository checkout with `apps/admin/Dockerfile.prod`

The test API must be the MFA-enabled API build from the reviewed feature branch. Its runtime currently showed `ADMIN_MFA_ENCRYPTION_KEY` and `CORS_ORIGINS` as missing, so the Admin login/MFA flow is NOT ready until the test API is configured with a unique staging Fernet key and an explicit staging CORS allowlist. Never reuse production secrets.

## Start the Admin UI only

From the repository root on the dedicated host:

```sh
docker compose -f deploy/staging/docker-compose.admin-test.yml config
docker compose -f deploy/staging/docker-compose.admin-test.yml build admin-test-ui
docker compose -f deploy/staging/docker-compose.admin-test.yml up -d admin-test-ui
docker ps --filter name=balkan-admin-test-admin-ui
docker logs --tail 80 balkan-admin-test-admin-ui
curl -fsS -o /dev/null -w 'Admin login HTTP %{http_code}\n' http://127.0.0.1:13100/login
```

Expected smoke-test response: HTTP 200. The UI is bound to host loopback only at `127.0.0.1:13100`; it is not publicly exposed. It joins the two existing Docker networks with the alias `balkan-events-admin-test`. No Nginx vhost is changed.

If the checkout is not on this branch, do not run these commands until the PR is reviewed and the branch is checked out. Do not run the production-only `.github/workflows/deploy-hetzner-admin.yml` for staging.

## Stop / remove only this test UI

```sh
docker compose -f deploy/staging/docker-compose.admin-test.yml down
```

This removes only the Admin UI container created by this overlay. It does not remove either external network or any existing test/live container.

## Not yet a production release

This proves only that the Admin frontend image builds and its login route responds. It does not prove MFA, API authorization, migrations, all Admin modules, or production readiness. Those require the matching isolated MFA API, test database, staging-only secrets, and end-to-end verification. Keep `admin.balkanevents.org` routed to the storefront until a separate approved production cutover.
