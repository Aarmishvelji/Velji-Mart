# Velji Mart Project Audit

## Scope and architecture

- Angular 22.2, standalone components, `bootstrapApplication`, and a single eager route table with lazy-loaded feature pages.
- 140 files currently exist under `src/app` before adding the splash: standalone page/component files, templates, styles, specs, and services.
- Application code is concentrated in `src/app`; there are no `backend` or `database` directories. The only public asset is `public/favicon.ico`.
- Authentication and business data are currently browser/local-storage based. `ApiService` is a REST-ready client, not a backend.
- No files were removed or relocated as part of this audit. See [project structure](./PROJECT_STRUCTURE.md) for a safe migration direction.

## Existing capabilities

- Customer storefront, catalog/product details, cart/checkout, wishlist, invoices, recipes, nutrition, sales, contact, and feedback.
- Admin, customer, delivery, supplier, and finance portals. Finance has CFO, accountant, and auditor role variants.
- Supplier management/map/portal and delivery status/operations.
- Shared navigation, cart dialog, chatbot, cursor, theme/settings, and invoice/PDF services.

## Findings

| Area          | Finding                                                                                                                                                                                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Startup       | The original root route entered `Welcome` directly. A short splash now checks the current auth session and routes to login or the role-specific destination.                                                                                                                  |
| Login         | The existing form accepts either username or email in one identifier field, plus password; it does not request both identifiers separately.                                                                                                                                   |
| Structure     | Components are grouped by page in a flat `src/app` tree. Existing imports are relative and tightly connected; a broad move would require coordinated import and route rewrites.                                                                                               |
| Similar names | `inventory` is the customer product catalogue and `inventory-management` is the admin stock tool; they are not duplicate screens. `auth.service.ts` re-exports `auth.ts`. `guards/auth.guard.ts` re-exports `auth-guard.ts`.                                                  |
| Routing       | Most routed pages are wired. `reviews` is embedded in product details, not a standalone route. The base `/finance` route has no required role in route metadata, while the component performs a finance-role check; role-specific finance routes do include role metadata.    |
| Naming        | `admin-dasboard` is misspelled in its directory and template filenames but is consistently imported by the current route. Renaming it should be a separate coordinated cleanup.                                                                                               |
| Data models   | Most TypeScript interfaces/types are declared alongside their components or services; there is no dedicated `models` directory.                                                                                                                                               |
| Assets        | No brand-logo asset is present. The splash uses an inline lightweight monogram instead of adding an asset dependency.                                                                                                                                                         |
| Startup setup | Added the missing `jspdf`, `leaflet`, `three`, their type packages, `zone.js`, and `src/environments/environment.ts`; configured Zone.js as an Angular polyfill. The environment points API calls to `http://localhost:3000/api`; this project does not include that backend. |
| Local serving | `npm.cmd start -- --no-open --host 127.0.0.1` compiled successfully and the browser rendered the login page after the splash at `http://127.0.0.1:4200/`.                                                                                                                     |
| Tests/build   | `npm.cmd test -- --watch=false` passes (66 tests). Production build compiles but exits on existing component stylesheet budget errors; it also reports an initial bundle budget warning. The development server is unaffected.                                                |

## Immediate recommendations

1. Address the existing production stylesheet budgets if production builds are required.
2. Configure `apiBaseUrl` for the intended backend before using `ApiService`; no backend is included here.
3. Keep the current standalone architecture. Migrate one feature at a time into `core`, `shared`, `layouts`, and `features` as described in [project structure](./PROJECT_STRUCTURE.md).
4. Keep `AuthGuard` and route roles as navigation controls only. Production access control and authentication require a trusted server-side identity/authorization layer.
5. Confirm the full dashboard requirements before adding role-specific pages; the supplied request ends before naming the three dashboard types.
