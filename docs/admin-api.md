# Admin frontend integration

UI: https://essrafoods.com/admin (also `/admin/login` and `/admin/dashboard`).

Live API: https://api.essrafoods.com/api/v1/admin. Dashboard, customer reads, and category CRUD are implemented. Products, orders management, and settings remain API-ready and show unavailable states until their handlers exist. Inventory, CMS, and admin Profile have been removed.

`VITE_ADMIN_API_BASE_URL` defaults to `https://api.essrafoods.com/api/v1/admin`. Never put secrets in Vite settings. Admin accounts and sessions use the separate backend `admin` and `admin_sessions` tables. Mutations obtain their CSRF token from `/api/v1/admin/auth/me`; customer sessions do not grant admin permissions. There is no public admin signup.

The manually provisioned account is essrafoods@gmail.com. Admins can sign in now using an emailed six-digit OTP; no Google Client ID is required for that flow. The UI also retains a disabled Google button while `ADMIN_GOOGLE_CLIENT_ID` is empty. Set that public Web Client ID on the backend after configuring Google's authorized JavaScript origins to enable Google later. No password, mock login, or browser-stored token is used. See the backend HOSTINGER.md for provisioning and deployment instructions.

The admin login reuses the storefront auth layout and imagery. Admin styles use the storefront's Manrope and DM Serif Text fonts, #FBFBF9 background, #6E2125 maroon navigation, #E61919 actions, #BF0013/#E91D23 accents and #E8DEC8 borders. Styling remains Tailwind utilities, with the shared theme/fonts loaded locally.

## Adapter contract

Collections: `GET /{customers|categories|products|orders}?page=1&pageSize=20&search=&status=`. Return `{ "data": { "items": [], "total": 0, "statuses": [], "fields": [], "capabilities": { "create": false, "update": false, "delete": false } } }`.

Records need stable `id` values. Column names are mapped in `src/data/adminResources.js`. Unknown values display a dash. Search, filters, totals and pagination come from the server; CSV export includes the current page only.

Editable fields come from API metadata, such as `{ "name": "name", "label": "Name", "type": "text", "required": true }`. Supported types: text, email, tel, number, url, date, datetime-local, textarea, image and select. Select uses `options: [{ "value": "...", "label": "..." }]`. Creation/editing require both field metadata and explicit API permission. No permission metadata means disabled actions.

Writes: `POST /{resource}`, `PATCH /{resource}/{id}`, `DELETE /{resource}/{id}`. Successful responses use `{ "data": ... }` or HTTP 204; errors use `{ "error": { "message": "...", "details": [] } }` and an appropriate status code. Deletion requires confirmation. No mutation displays success before the server accepts it.

`GET /dashboard?days=30`: data contains optional ISO `currency`, `stats` with keys `revenue`, `orders`, `customers`, `products` (each with numeric `value` and optional numeric `change` percent), `sales: [{ "label": "...", "revenue": 0 }]`, and `recentOrders` (id, customer, date, numeric amount, status). The UI never invents metrics, a chart, orders or currency.

Reserved settings contract: `GET /settings` returns `{ "data": { "values": {}, "fields": [], "canUpdate": false } }`. `PATCH /settings` saves allowed fields when implemented. This form does not contain fictional store settings.

Adapt `src/lib/http/adminClient.js` and the column mappings to the actual API documentation once available. Missing endpoints currently show an unavailable message and retry option.

## Tailwind

`global.css` contains Tailwind imports and shared `@apply` document defaults. `variables.css` and `fonts.css` retain approved theme tokens and font declarations. The `*.classes.js` files compose statically discoverable Tailwind utilities, including responsive/state/descendant variants preserving the existing layouts. Class markers support state selectors and DOM tests, with no custom CSS rules. Runtime CSS variables provide only animation timing and carousel position. Swiper retains its vendor styles.
