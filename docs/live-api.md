# Live API configuration

All browser HTTP clients default to `https://api.essrafoods.com/api/v1`.
No local Node server or Vite API proxy is required. Optional public build settings:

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

If testing from localhost is still required, use a same-site HTTPS development
setup or local backend override: production SameSite=Lax cookies are intentionally
not available to an unrelated localhost site. Do not weaken production cookies.

Check the deployed API DNS, TLS, `/api/v1/auth/me` (401 when signed out), CORS
preflight from the actual storefront origin, and signup/login session persistence
after deployment. No database or SMTP credentials belong in frontend settings.
