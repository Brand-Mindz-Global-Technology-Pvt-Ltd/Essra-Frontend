# Live API configuration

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

With VITE_API_BASE_URL unset/empty, `npm run dev` uses `/api/v1`. Vite proxies
these requests to the separate Node backend at `http://127.0.0.1:4000`. All API
handlers remain in Essra-Backend. Run `npm start` in that directory using its
private development .env, then `npm run dev` in Essra-Frontend.

Local backend configuration: NODE_ENV=development, HOST=127.0.0.1, PORT=4000,
CORS_ORIGINS=http://127.0.0.1:5173,http://localhost:5173. Keep existing database
and mail credentials private in the backend. Restart Vite after removing any
stale VITE_API_BASE_URL/VITE_ADMIN_API_BASE_URL override pointing to the live API.

Do not add HTTP localhost origins to the production backend or weaken production
cookies: a local HTTP page is not same-site with the live HTTPS API. A local
Node instance uses development cookies; production keeps Secure cookies and its
HTTPS origin allowlist. `npm run build` still targets the live HTTPS API.

Check the deployed API DNS, TLS, `/api/v1/auth/me` (401 when signed out), CORS
preflight from the actual storefront origin, and signup/login session persistence
after deployment. No database or SMTP credentials belong in frontend settings.
