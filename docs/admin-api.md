# Admin frontend integration

UI: https://essrafoods.com/admin (also `/admin/login` and `/admin/dashboard`).

Live API: https://api.essrafoods.com/api/v1/admin. Dashboard, customer reads, and category CRUD are implemented. Products, orders management, and settings remain API-ready and show unavailable states until their handlers exist. Inventory, CMS, and admin Profile have been removed.

`VITE_ADMIN_API_BASE_URL` defaults to `https://api.essrafoods.com/api/v1/admin`. Never put secrets in Vite settings. Admin accounts and sessions use the separate backend `admin` and `admin_sessions` tables. Mutations obtain their CSRF token from `/api/v1/admin/auth/me`; customer sessions do not grant admin permissions. There is no public admin signup.

The manually provisioned account is essrafoods@gmail.com. Admins can sign in now using an emailed six-digit OTP; no Google Client ID is required for that flow. The UI also retains a disabled Google button while `ADMIN_GOOGLE_CLIENT_ID` is empty. Set that public Web Client ID on the backend after configuring Google's authorized JavaScript origins to enable Google later. No password, mock login, or browser-stored token is used. See the backend HOSTINGER.md for provisioning and deployment instructions.

The admin login reuses the storefront auth layout and imagery. Admin styles use the storefront's Manrope and DM Serif Text fonts, #FBFBF9 background, #6E2125 maroon navigation, #E61919 actions, #BF0013/#E91D23 accents and #E8DEC8 borders. Styling remains Tailwind utilities, with the shared theme/fonts loaded locally.

## Adapter contract

Collections: `GET /{customers|categories|products|orders}?page=1&pageSize=20&search=&status=`. Return `{ "data": { "items": [], "total": 0, "statuses": [], "fields": [], "capabilities": { "create": false, "update": false, "delete": false } } }`.

Records need stable `id` values. Column names are mapped in `src/data/adminResources.js`. Search, filters, totals and pagination come from the server. Generic resources export the current page; the Section 1.1 Customers implementation exports the complete filtered dataset through its authenticated CSV endpoint.

## Section 1.1 customer list (local review only)

Section 1.2 now enables Add/Edit below; the historical pending descriptions in
this section describe the earlier implementation. View/Order History remain disabled.

Customers reuses ListingPage, DataState, admin styling and useAdminData. It shows
all eleven required columns. Add/Edit are disabled and marked pending Section 1.2;
View/Order History are disabled and marked pending Section 1.3. No customer editor
or profile workflow is enabled in this stage.

`GET /admin/customers` accepts search, customerType, registrationSource, status,
page and pageSize. Source/type are backend-owned; null legacy values display
Unverified. Search covers ID/name/mobile/email. Filter changes reset pagination.
Dates show UTC, numeric columns are aligned, currencies remain separate, and
financial limitations are displayed. No mock records are used by the UI.

Export uses `GET /admin/customers/export` with current filters but no pagination.
It downloads a validated CSV response, sends the admin cookie, supports loading,
failure/retry and cancellation when filters change or the page unmounts. The
backend includes calculation limitations in CSV and checks authorization.

Tests: `node --test --test-concurrency=1 tests/customer-list.test.js
tests/admin-api.test.js tests/api-config.test.js`. These tests use isolated
fixtures/mocks; actual MariaDB persistence is verified by the backend's guarded
`tests/integration/customer-list.local.test.js`, which never loads production env.

For browser review, first prepare a separate local backend/database with migration
013 and local admin access; do not start the normal backend command with the
production-connected `.env`. Follow the explicit local API setup in live-api.md.
Check all columns, unknown legacy source, paid/unpaid/cancelled/refund-marked
orders, multiple currencies, all filters, pagination, full CSV export, empty/error
states and disabled pending actions. Do not deploy before review/approval.

## Section 1.2 customer editor (local review only)

Customers now opens CustomerEditor for enabled Add/Edit actions. It reuses
AdminDialog and the current admin colours, fonts and controls. Basic Details,
Address Details and Additional Details contain required indicators, country/mobile
validation, read-only identity/source/audit fields, optional offline email, status,
alternate mobile, repeatable typed addresses/defaults and private notes. View and
Order History remain pending Section 1.3; no customer profile is implemented.

Mobile lookup is debounced/cancellable, excludes the current ID during editing,
and blocks duplicate creation with an Edit existing customer action. Server-side
normalization and database uniqueness still enforce concurrent requests. Saving
has an immediate submission guard, disables controls, shows server validation,
and refreshes the list with a success message. Stale records offer reload; dirty
forms warn on close/navigation. New customers return to page one; current filters
still apply. Only changed/new addresses are sent, preserving untouched legacy
addresses. Existing saved addresses cannot be deleted from this stage's editor.

Editor ID/type/source are never sent as editable fields. Admin identity supplies
audit fields. A linked website login email is read-only pending a separate
verified change process. Creating offline records never generates fake email or
credentials. Activation uses the existing verified website signup flow and the
original ID, not an automatic public mobile match.

Local manual review: use the explicit loopback VITE_LOCAL_API mode in live-api.md,
a separate migrated local database and local admin session. Create with/without
email, test invalid name/mobile/postal codes, formatting-equivalent duplicates,
Edit existing customer, multiple Billing/Shipping addresses and independent
defaults. Save, reload and check audit metadata and list values. Test Cancel with
dirty changes, stale edits, deactivation/session expiry and notes privacy through
customer APIs. Activate a recorded-email offline customer with the existing email
OTP signup and confirm its ID and Admin/Offline source remain unchanged. Do not
use live services/data for this review.

Editable fields come from API metadata, such as `{ "name": "name", "label": "Name", "type": "text", "required": true }`. Supported types: text, email, tel, number, url, date, datetime-local, textarea, image and select. Select uses `options: [{ "value": "...", "label": "..." }]`. Creation/editing require both field metadata and explicit API permission. No permission metadata means disabled actions.

Writes: `POST /{resource}`, `PATCH /{resource}/{id}`, `DELETE /{resource}/{id}`. Successful responses use `{ "data": ... }` or HTTP 204; errors use `{ "error": { "message": "...", "details": [] } }` and an appropriate status code. Deletion requires confirmation. No mutation displays success before the server accepts it.

`GET /dashboard?days=30`: data contains optional ISO `currency`, `stats` with keys `revenue`, `orders`, `customers`, `products` (each with numeric `value` and optional numeric `change` percent), `sales: [{ "label": "...", "revenue": 0 }]`, and `recentOrders` (id, customer, date, numeric amount, status). The UI never invents metrics, a chart, orders or currency.

Reserved settings contract: `GET /settings` returns `{ "data": { "values": {}, "fields": [], "canUpdate": false } }`. `PATCH /settings` saves allowed fields when implemented. This form does not contain fictional store settings.

Adapt `src/lib/http/adminClient.js` and the column mappings to the actual API documentation once available. Missing endpoints currently show an unavailable message and retry option.

## Tailwind

`global.css` contains Tailwind imports and shared `@apply` document defaults. `variables.css` and `fonts.css` retain approved theme tokens and font declarations. The `*.classes.js` files compose statically discoverable Tailwind utilities, including responsive/state/descendant variants preserving the existing layouts. Class markers support state selectors and DOM tests, with no custom CSS rules. Runtime CSS variables provide only animation timing and carousel position. Swiper retains its vendor styles.


## Section 1.3 ? Customer Profile (local review only)

Customer list View and Order History actions are now enabled by backend capability
flags. They open a dedicated profile within the existing admin workspace; Back to
Customers retains list search, filters and page. The five panels use the existing
admin classes, table, loading/error/retry and dialog components:

- Customer Information: ID, contact fields, source/type/status and available audit data.
- Saved Addresses: separate Billing, Shipping and historical Unclassified groups,
  default indicators, contacts, full address and landmark. Edit Customer and Manage
  addresses both open the existing Section 1.2 editor.
- Purchase Summary: shared list policy, separate currency amounts, paid Last Purchase
  Date and actual cancelled count. Unknown channel/refund data stays unavailable.
- Order History: server pagination, snapshot products, amount, recorded payment/order
  statuses, invoice access and tracking. Order detail, PDF download and print reuse
  existing components via the customer-scoped endpoint.
- Internal Notes: existing notes and author/time fields, protected update with revision
  check and duplicate-submit guard, unsaved-note warnings on profile actions/reload
  and browser unload. Notes are admin only.

Client requests use existing authenticated HTTP utilities. Initial profile requests
are one detail, one summary and one history page, including React StrictMode.
Paging fetches history only; a notes save refreshes customer details only. Order detail
is fetched only when opened and includes both customer and order IDs. Saved-address
editing refreshes customer details through the existing editor callback.

New reads: `GET /admin/customers/:id/summary`, `GET /admin/customers/:id/orders`,
`GET /admin/customers/:id/orders/:orderId`; reused reads/writes: customer detail,
customer editor, `PATCH /admin/customers/:id/notes`. All include cookies, with existing
CSRF protection for writes. Wrong customer response IDs are rejected by the profile.

### Consolidated local review checklist

| Section | Completed scope | Dependencies / limits |
| --- | --- | --- |
| 1.1 Customer List | Real DB list, search, source/type/status filters, pagination, UTC dates, per-currency purchase totals and full filtered CSV | Historical registration source remains Unverified; no invented refund totals |
| 1.2 Add/Edit Customer | Mobile validation/uniqueness, optional offline email, typed/default addresses, revisions, internal notes/audit, safe existing-account activation | Legacy phone conflicts require review before migration; no guessed address/source classification |
| 1.3 Customer Profile | Five profile panels, list navigation, reused editor, shared summary, customer-only order pagination/details/invoices, notes updates/privacy | No reliable order-channel or refund ledger; no offline-order creation module |

Manual review on the isolated local setup:

1. Sign into admin and open Customers ? View for an existing Website customer and
   a newly created Admin customer without email. Check displayed fields and audit data.
2. Open Edit Customer/Manage addresses; save multiple Billing/Shipping addresses and
   defaults. Confirm historical Unclassified addresses retain their classification.
3. Compare list purchase totals against the profile for paid, unpaid, cancelled and
   multi-currency fixture orders. Check unavailable refund/channel labels and a customer
   without orders.
4. Open Order History from the list, page through orders and open an order. Inspect
   products, price breakdown, delivery address/status/tracking; download PDF and print.
5. Change Internal Notes, save, check author/date, then try stale-revision and unsaved
   navigation cases. Confirm website account responses never include private notes.
6. Return to Customers and confirm search/filter/page are retained; retest Add/Edit and CSV.
7. Unauthenticated requests, website sessions and wrong-customer order IDs must fail.

Automated coverage is in customer list/editor/profile, admin HTTP adapter, invoice/PDF
and isolated backend integration tests. Real browser printing remains a manual review
step. All code remains uncommitted, unpushed and undeployed; no production migration,
records, environment or service changes are authorized by this implementation.


### Section 1.3 implementation inventory and verification

New backend files:
- `src/customerPurchases.js`: shared list/export/profile purchase aggregation.
- `src/adminOrderDetails.js`: shared global/customer-scoped order DTO.
- `src/routes/customerProfile.routes.js`: protected summary and paginated history/detail.
- `tests/integration/customer-profile.local.test.js`: disposable database security/persistence fixtures.

Updated backend files for 1.3:
- `src/routes/customer.routes.js`: shared aggregation, profile routes and View/History capabilities.
- `src/routes/admin.routes.js`: reuse order detail helper.
- `docs/API.md`: endpoint, policy, migration and local test documentation.

New frontend files:
- `src/pages/admin/CustomerProfile.jsx`: five profile sections and protected notes updates.
- `tests/customer-profile.test.js`: scoped reads, request counts, notes, addresses, paging, errors and editor callbacks.

Updated frontend files for 1.3:
- `src/pages/admin/Customers.jsx`: View/History navigation and existing editor refresh.
- `src/lib/http/adminClient.js`: customer-scoped adapters and notes update method.
- `src/components/admin/AdminOrderDetails.jsx`: optional customer-scoped read.
- `src/utils/orderInvoice.js`, `src/utils/orderInvoicePdf.js`: nullable-email invoices.
- `tests/customer-list.test.js`: navigation, retained filters and history focus.
- `tests/admin-api.test.js`: nested path encoding, scoped IDs, cookie/CSRF checks.
- `tests/invoicePdf.test.js`: real PDF download into temporary OS directory and cleanup.
- `docs/admin-api.md`: this review guide.

Previously uncommitted 1.1/1.2 files are preserved, including migrations 013-015,
validation/normalization, customer editing, signup activation, website account address
handling, editor/list tests and API configuration. No new dependency or migration is
required by 1.3; no historical migration was changed for 1.3.

Verification on 10 December 2026:
- Backend `node --test --test-concurrency=1 tests/*.test.js`: 36 passed.
- Isolated customer list/editor/profile integration tests: 19 passed, no skips.
- Selected frontend regression tests: 20 passed (customer list/editor/profile, admin
  UI/HTTP/auth, API config/boundary, invoices/PDF, account profile, auth HTTP and request lifecycle).
- ESLint, Vite production build, new backend syntax checks and both repository
  `git diff --check` checks passed. Git emitted line-ending normalization warnings,
  without whitespace errors. Parallel frontend tests emitted non-blocking Vite HMR
  port warnings; assertions passed and test servers were closed.
- PDF download verification generated a valid PDF for an offline customer without
  email, checked its bytes and removed the temporary file/directory. Native browser
  print UI remains a manual review step; no visual browser review is claimed.
- Disposable fixture databases were removed (remaining count zero) and the isolated
  loopback MariaDB instance was shut down. Production DB/server were not accessed.
- No files staged, no commits/pushes/deployment; tmp, node_modules, dist and env files
  remain ignored. Stop at 1.3; payment/refund/offline-order modules remain out of scope.


## Local audit fixes (pending manual review; not deployed)

The workspace now accepts the customer profile's existing leave check before
sidebar/topbar navigation and sign-out. Cancelling keeps the same profile and
notes, selecting the current module does nothing, and an in-progress save blocks
navigation. Back/Edit and workspace navigation share the same confirmation check;
registration is cleaned up when the profile unmounts, avoiding duplicate or stale
confirmation prompts. Browser unload retains its existing warning.

CustomerEditor checks cancellation before starting its detail request as well as
before applying results/errors. StrictMode's discarded first effect makes no HTTP
request, and an older response cannot overwrite the current record. Loading,
errors and explicit retry remain available. React StrictMode stays enabled.

Vite-backed tests now use `server: { middlewareMode: true, hmr: false, ws: false }`.
In the installed Vite, hmr:false alone does not disable the middleware WebSocket
listener, so parallel workers previously collided on 24678. This change is test
only; production vite.config.js is unchanged.

Regression coverage: `tests/customer-hotfix.test.js` exercises editor cancellation,
StrictMode request count, stale responses/retry and actual workspace/sidebar dirty
notes navigation including save completion and guard cleanup. The existing customer
list/editor/profile and invoice tests remain in place.
