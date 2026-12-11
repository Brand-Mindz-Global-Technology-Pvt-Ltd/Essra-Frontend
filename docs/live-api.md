# Live API configuration

## Explicit isolated local review (Section 1.1)

The live defaults below are unchanged. For local-only testing, opt in explicitly
in the development process, without editing production env files:

```powershell
$env:VITE_LOCAL_API='true'
$env:VITE_API_BASE_URL='http://127.0.0.1:33318/api/v1'
$env:VITE_ADMIN_API_BASE_URL='http://127.0.0.1:33318/api/v1/admin'
npm.cmd run dev
```

This opt-in is accepted only when Vite DEV is true. In this mode both URLs must
use localhost/127.0.0.1/::1, with no credentials, query or fragment. Remote URLs
are rejected, and omitted settings default to 127.0.0.1:33318, never production.
Production builds do not enable this mode. Use 127.0.0.1 for both frontend and
backend to keep development cookies on the same site. There is no Vite proxy.
The backend must separately use an isolated local database and development
configuration; **do not run its production-connected default `.env`**.

Remove these process-local variables or close the shell after review. Nothing in
this stage changes production hosting variables or deploys the local migration.

## Default live connection

The browser calls `https://api.essrafoods.com/api/v1` directly in development and
production. Admin calls use `https://api.essrafoods.com/api/v1/admin`.
There is no Vite API proxy, local cookie rewriting or local backend requirement.
The Network panel therefore shows the live API host and its remote address.

```dotenv
VITE_API_BASE_URL=https://api.essrafoods.com/api/v1
VITE_ADMIN_API_BASE_URL=https://api.essrafoods.com/api/v1/admin
VITE_SITE_URL=https://essrafoods.com
```

Empty API variables use those same live defaults. Relative API paths, HTTP APIs
and localhost API overrides are rejected to prevent accidental local routing.
Restart Vite after changing `.env` files; rebuild production after changing its
hosting build settings.

## Local development sessions

Open the frontend at `http://127.0.0.1:5173` or `http://localhost:5173`.
The backend permits exactly those local browser origins in addition to its
configured production HTTPS origins. All protected requests still require a
valid customer/admin session and mutating requests require CSRF validation.

Local browser sessions use separate host-only cookies on `api.essrafoods.com`:
`__Host-essra_local_session` and `__Host-essra_local_admin_session`.
They are HttpOnly, Secure, SameSite=None and Partitioned. This isolates them
from normal live-site cookies, which keep their existing names and SameSite=Lax.
Browser JavaScript never reads session tokens. Sign in again after switching
from the old proxy, and separately when switching between the two local hosts.
Current browsers with partitioned-cookie support are required for local sign-in.
See [MDN: partitioned cookies](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies/Partitioned_cookies).

Backend `LOCAL_BROWSER_ORIGINS` defaults to the two exact origins above; set it
to an empty string to disable local browser access. Other HTTP origins, LAN
hosts, wildcard hosts and other loopback ports are rejected. Production
`CORS_ORIGINS` remains the exact HTTPS storefront allowlist, with credentials.
Requests from development use the live database and email service.

## API ownership

All API handlers, database queries, credential checks, product validation,
order pricing and email delivery run in `Essra-Backend/src/routes`, mounted by
`Essra-Backend/src/app.js`. Frontend `src/lib/http/*Client.js` files only send
browser requests and handle responses. Private settings belong in the backend.
`tests/backend-boundary.test.js` checks this separation.


## Local Google linking enhancement (pending approval)

The existing Google button supports the backend's 202 `google-link` challenge.
The shared email verification panel asks only for the recorded international mobile
and code, with resend, expiry, busy and error states. AuthProvider stays signed out
until verification succeeds and /auth/me confirms the same customer cookie session.
POST /auth/google/link/verify and /auth/google/link/resend reuse the existing HTTP
client. No Google token is persisted and no signup/password form is required.
First-time linking preserves the existing Admin/Offline identity and addresses/orders.
Missing-email records require verified admin/support correction before linking; no
phone-only merge is performed. This requires backend migration 016 after a separately
approved deployment. Current live credentials/configuration are unchanged.
