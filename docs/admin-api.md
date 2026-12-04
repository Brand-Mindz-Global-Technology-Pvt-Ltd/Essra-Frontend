# Admin frontend integration

UI: http://127.0.0.1:5173/admin/dashboard

Local Node backend: http://127.0.0.1:4000. It implements `/api/v1/auth/*` and authenticated `/api/v1/account/*` routes. **No admin endpoints exist yet.** The following contract describes the frontend adapter, not working backend routes. No SQL or backend changes were made.

`VITE_ADMIN_API_BASE_URL` defaults to `/api/v1/admin`, through the existing Vite `/api` proxy to port 4000. Change this public setting when the admin API is supplied. Never put secrets in Vite settings. Requests include session cookies; mutations obtain CSRF from the existing `/api/v1/auth/me` endpoint. The future server must enforce administrator authorization and field validation independently. The current customer login does not grant admin permissions.

## Adapter contract

Collections: `GET /{customers|categories|products|orders|inventory|banners|pages|testimonials}?page=1&pageSize=20&search=&status=`. Return `{ "data": { "items": [], "total": 0, "statuses": [], "fields": [], "capabilities": { "create": false, "update": false, "delete": false } } }`.

Records need stable `id` values. Column names are mapped in `src/data/adminResources.js`. Unknown values display a dash. Search, filters, totals and pagination come from the server; CSV export includes the current page only.

Editable fields come from API metadata, such as `{ "name": "name", "label": "Name", "type": "text", "required": true }`. Supported types: text, email, tel, number, url, date, datetime-local, textarea and select. Select uses `options: [{ "value": "...", "label": "..." }]`. Creation/editing require both field metadata and explicit API permission. No permission metadata means disabled actions.

Writes: `POST /{resource}`, `PATCH /{resource}/{id}`, `DELETE /{resource}/{id}`. Successful responses use `{ "data": ... }` or HTTP 204; errors use `{ "error": { "message": "...", "details": [] } }` and an appropriate status code. Deletion requires confirmation. No mutation displays success before the server accepts it.

`GET /dashboard?days=30`: data contains optional ISO `currency`, `stats` with keys `revenue`, `orders`, `customers`, `products` (each with numeric `value` and optional numeric `change` percent), `sales: [{ "label": "...", "revenue": 0 }]`, and `recentOrders` (id, customer, date, numeric amount, status). The UI never invents metrics, a chart, orders or currency.

`GET /profile` and `GET /settings`: `{ "data": { "values": {}, "fields": [], "canUpdate": false } }`. `PATCH /profile` and `PATCH /settings` save allowed fields. These forms do not contain fictional initial names, emails or store settings.

Adapt `src/lib/http/adminClient.js` and the column mappings to the actual API documentation once available. Missing endpoints currently show an unavailable message and retry option.

## Tailwind

`global.css` contains Tailwind imports and shared `@apply` document defaults. `variables.css` and `fonts.css` retain approved theme tokens and font declarations. The `*.classes.js` files compose statically discoverable Tailwind utilities, including responsive/state/descendant variants preserving the existing layouts. Class markers support state selectors and DOM tests, with no custom CSS rules. Runtime CSS variables provide only animation timing and carousel position. Swiper retains its vendor styles.
