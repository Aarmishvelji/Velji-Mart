# Missing Components and Setup Gaps

This list distinguishes absent architectural pieces from functionality already implemented in existing pages. It does not create duplicates or assume the unfinished dashboard list in the request; the prompt stops after “Support these three dashboard types.”

## Missing architecture or startup pieces

- **Splash screen:** absent before this task; added as `src/app/splash/` and connected to the root route.
- **Dedicated layouts:** no public, admin, finance, or HR layout components currently exist. Pages provide their own page framing and navigation.
- **Shared directives and pipes:** no dedicated `shared/directives` or `shared/pipes` directories were found.
- **Environment configuration:** `src/environments/environment.ts` now exists with a local API URL default. Set it to the real backend URL when a backend is available; none is included in this repository.
- **Brand assets:** only a favicon exists under `public`; there is no reusable logo/brand asset.
- **Server and database:** no backend or database source/configuration is present; current authentication/data services are local browser implementations.

## Product-area gaps against the suggested structure

| Suggested area       | Existing coverage                                                                | Gap                                                                    |
| -------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Dashboards           | Admin, customer, delivery, supplier portal, and finance (CFO/accountant/auditor) | No HR dashboard; exact three requested dashboard types are unspecified |
| Users                | Admin dashboard has an in-page user table                                        | No dedicated users feature/page                                        |
| Sales                | Sales page exists                                                                | Present                                                                |
| Purchases            | Purchase management exists                                                       | Present                                                                |
| Products             | Customer catalogue and product details                                           | Present                                                                |
| Inventory            | Customer catalogue and admin inventory management/stock pages                    | Present; naming reflects separate purposes                             |
| Finance / accounting | Finance dashboard includes role-specific views                                   | No separate accounting feature/page                                    |
| HR / employees       | No corresponding components found                                                | Both absent                                                            |
| Inquiry              | Contact form and feedback pages exist                                            | No separate inquiry feature folder; contact is the current entry       |
| Suppliers            | Supplier management, map, and supplier portal exist                              | Present in separate page folders                                       |
| Delivery             | Delivery dashboard and application-status page exist                             | Present                                                                |
| Reports              | No dedicated reports component found                                             | Absent                                                                 |
| Customer             | UserDashboard exists                                                             | Present                                                                |
| Cuisines & recipes   | Global cuisine page combines international and traditional recipe services      | Present                                                                |
| Sehat AI             | Chatbot exists in the shell                                                      | No clearly identified Sehat AI-specific feature/integration            |

## Existing files needing follow-up, not deletion

- `src/app/reviews/` is consumed by ProductDetail even though it has no route.
- `src/app/services/auth.service.ts` is a public re-export of the implementation in `auth.ts`.
- `src/app/guards/auth.guard.ts` is a re-export of `auth-guard.ts`.
- `src/app/admin-dasboard/` is misspelled; route imports currently consistently use that name.

## Setup and build notes

- Added the existing source's missing dependencies (`jspdf`, `leaflet`, `three`), corresponding type packages, and `zone.js`; the Angular build now compiles the app.
- Added `zone.js` to Angular's polyfills because `app.config.ts` uses Zone-based change detection.
- The complete test suite passes (66 tests).
- The production build still exits because existing component stylesheet sizes exceed `angular.json` budgets. `ng serve` uses development configuration and starts successfully.
