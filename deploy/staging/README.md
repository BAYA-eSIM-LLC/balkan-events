# BALKAN EVENTS staging

This stack is intentionally separate from production. It creates its own PostgreSQL
volume and database, API, Next.js web container, and internal Nginx proxy. It does
not import production data or connect to the production PostgreSQL container.

## Required host setup

1. Create a DNS A record for `staging.balkanevents.org` pointing to the Hetzner
   server. Do not change the production DNS record.
2. On the server, create `deploy/staging/.env.staging` from
   `.env.staging.example`. Generate unique long random values for
   `POSTGRES_PASSWORD` and `SECRET_KEY`.
3. Put the existing Stripe TEST MODE secret key in `STRIPE_SECRET_KEY`.
   Create a separate webhook endpoint in Stripe test mode for
   `https://staging.balkanevents.org/api/payments/stripe/webhook` and put its
   signing secret in `STRIPE_WEBHOOK_SECRET`. Never use an `sk_live_` key.
4. Create the HTTP Basic Auth file before starting the stack:
   `htpasswd -c deploy/staging/.htpasswd stagingtester`
   Use a unique password and share it only with approved testers.
5. Start the isolated stack from the repository root:

   ```bash
   docker compose --env-file deploy/staging/.env.staging -f deploy/staging/compose.yml config --quiet
   docker compose --env-file deploy/staging/.env.staging -f deploy/staging/compose.yml up -d --build
   docker compose --env-file deploy/staging/.env.staging -f deploy/staging/compose.yml ps
   ```

6. Configure the existing host-level Nginx to proxy the TLS virtual host
   `staging.balkanevents.org` to `http://127.0.0.1:8081`. Keep the existing
   production virtual host unchanged. Issue a separate TLS certificate for the
   staging hostname only after its DNS record resolves to this server.

## Safety controls

- The database name, database user, Docker network, and named volume are staging-only.
- No production database volume, production compose project, or production API
  container is referenced.
- The staging web/API are bound behind host Nginx; the staging stack publishes
  only `127.0.0.1:8081`, not a public application port.
- HTTP Basic Auth protects the web app and ordinary API routes. Only the exact
  Stripe webhook path bypasses Basic Auth; Stripe signature verification remains
  mandatory in the API.
- The response includes `X-Robots-Tag: noindex`.
- Use only test-mode Stripe credentials. Never copy production customer data.
- Do not run production deploy workflows or merge this branch as part of staging
  setup.

## Important limitation

These files prepare the staging stack, but do not create DNS records, install
host-level Nginx configuration, provision TLS, or deploy containers to Hetzner.
Those steps require authorized DNS/server access and must be performed and
verified separately. Until then, the staging URL is not confirmed live.
