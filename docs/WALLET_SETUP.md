# Wallet Integration Setup

Apple Wallet and Google Wallet ticket-pass generation is implemented in the API.
The integrations remain unavailable until the official issuer credentials below are installed as server environment variables.

## Apple Wallet (PassKit)

Create a Pass Type ID in Apple Developer:
1. Open Certificates, Identifiers & Profiles → Identifiers → Pass Type IDs.
2. Create the identifier `pass.org.balkanevents.ticket` (or use the exact value configured on the server).
3. Create a Pass Type ID certificate and export its private key as PEM.
4. Download the Apple WWDR intermediate certificate.

Configure these API environment variables. Each certificate/key variable accepts either PEM text or a path to a PEM file.

| Variable | Description |
|----------|-------------|
| APPLE_PASS_CERT | Pass Type ID certificate in PEM format or file path |
| APPLE_PASS_KEY | Matching private key in PEM format or file path |
| APPLE_PASS_KEY_PASSWORD | Optional private-key password |
| APPLE_TEAM_ID | Apple Developer Team ID |
| APPLE_PASS_TYPE_ID | Pass Type Identifier |
| APPLE_WWDR_CERT | Apple WWDR intermediate certificate in PEM format or file path |

The API creates a signed .pkpass containing the ticket QR code and event details. Never commit certificates or private keys to Git.

## Google Wallet

1. Create or select an issuer account in Google Pay & Wallet Console.
2. Complete issuer onboarding and obtain the Issuer ID.
3. Create a Google Cloud service account and grant the Google Wallet API issuer permissions.
4. Enable the Google Wallet API for the project.
5. Create an Event Ticket Class in the issuer account and note its class ID.
6. Store the service-account JSON key securely on the API server.

Configure:

| Variable | Description |
|----------|-------------|
| GOOGLE_WALLET_ISSUER_ID | Google Wallet issuer ID |
| GOOGLE_WALLET_SERVICE_ACCOUNT | Service-account JSON text or path to the JSON key file |
| GOOGLE_WALLET_CLASS_ID | Event Ticket Class ID; may be the short class ID or fully qualified issuer.class ID |

The API signs a Save to Google Wallet JWT for each ticket. The Event Ticket Class must already exist and be approved/usable by the issuer.

## API and ticket security

- `GET /wallets/status` reports whether each provider has the required configuration.
- `GET /wallets/apple/{ticket_id}.pkpass` returns the signed Apple Wallet pass.
- `GET /wallets/google/{ticket_id}/save-url` returns the Google Wallet save URL.
- Only the authenticated ticket owner may create a pass.
- Only paid, unused tickets may be added to a wallet.
- Refunded, unpaid, used, or non-owned tickets are rejected.
- QR content reuses the existing ticket validation payload; no new QR identity is generated.
- Private keys and service-account credentials are never returned by the API or committed to Git.

## Activation checklist

1. Add the Apple and Google credentials as encrypted server environment variables/secrets.
2. Restart/redeploy the API service so it reads the new values.
3. Verify `/wallets/status` reports `READY` for the configured provider.
4. Complete a real-device Apple Wallet and Google Wallet test using a paid test ticket.
