# Live API configuration

## Frontend/backend boundary

All API endpoints are implemented in `Essra-Backend/src/routes` and mounted by
`Essra-Backend/src/app.js`. Database queries, password/session checks, admin
permissions, product validation, order pricing and email delivery run there.

`src/lib/http/*Client.js` contains browser request adapters only: they call the
backend with `fetch`, send CSRF headers where required, and handle responses.
These files must remain in the frontend build. They do not host API routes or
contain private credentials. `config/developmentProxy.js` is local Vite routing
configuration, not an API implementation. Do not add Express handlers, database
drivers or server secrets to this repository. The boundary is checked by
`tests/backend-boundary.test.js`.

Production browser HTTP clients default to `https://api.essrafoods.com/api/v1`.
Production deployments do not need the Vite proxy. Optional production build settings:

```dotenv
VITE_API_BASE_URL=https://api.essrafoods.com/api/v1
VITE_ADMIN_API_BASE_URL=https://api.essrafoods.com/api/v1/admin
VITE_SITE_URL=https://essrafoods.com
```

Remove stale local URL overrides from hosting build settings or `.env*` files.
Vite embeds these values at build time: run `npm run build` and deploy the new
`dist` output after changing them. Configuring the admin URL does not add missing
admin endpoints to the backend.

On the live Node service, preserve the private database, SMTP and OTP settings and set:

```dotenv
NODE_ENV=production
CORS_ORIGINS=https://essrafoods.com,https://www.essrafoods.com
```

Restart the Node service after changing its environment. Keep exact allowed origins
and credentialed CORS; never use `*`. Cookies remain HttpOnly, Secure and host-only
on the API domain. The storefront and API must both use HTTPS. The Node listener
may remain on loopback behind the hosting reverse proxy; it is not a browser API
URL. Set `PORT`, `HOST` and `TRUST_PROXY_HOPS` according to the hosting topology.

## Local development

With VITE_API_BASE_URL unset/empty, `npm run dev` uses `/api/v1`. Vite forwards
these requests to `https://api.essrafoods.com` over verified HTTPS. The local
Node backend is not required. All API handlers stay in Essra-Backend.

The development-only proxy forwards the approved storefront Origin and translates
only the two ESSRA session cookie names for the loopback HTTP site. HttpOnly,
SameSite and expiry attributes are preserved. The live API's Secure, host-only
cookies and production CORS policy are unchanged. Browser JavaScript never reads
session tokens. Requests made from local development use the live database and
email service, so actions affect live accounts and data.

Leave VITE_API_BASE_URL and VITE_ADMIN_API_BASE_URL empty for local development;
restart Vite after changing these settings. The Network panel shows localhost
URLs because the browser talks to the proxy; the upstream is api.essrafoods.com.
Production builds continue to call the live HTTPS API directly, without proxy
cookie translation. No database, SMTP or Google secrets belong in frontend settings.
