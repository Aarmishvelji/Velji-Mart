# Existing Components and Services

Status means code and a template/style are present. “Routed” means an explicit route points to the page; it does not claim production readiness. Because the current build has missing dependencies, runtime behavior could not be verified in this audit.

## Pages and dashboard mapping

| Existing component            | Current location                | Feature / dashboard                                      | Wiring                                                           |
| ----------------------------- | ------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| `Welcome`                     | `src/app/welcome/`              | Public entry and account links                           | `/welcome`                                                       |
| `HomePage`                    | `src/app/home-page/`            | Public storefront home                                   | `/home`                                                          |
| `Inventory`                   | `src/app/inventory/`            | Customer product catalogue                               | `/shop`                                                          |
| `ProductDetail`               | `src/app/product-detail/`       | Customer product detail                                  | `/product/:id`                                                   |
| `Sales`                       | `src/app/sales/`                | Store promotions                                         | `/sales`                                                         |
| `MonthlyPackages`             | `src/app/monthly-packages/`     | Customer subscriptions/packages                          | `/monthly-packages`                                              |
| `Wishlist`                    | `src/app/wishlist/`             | Customer saved products                                  | `/wishlist`                                                      |
| `Checkout`                    | `src/app/checkout/`             | Customer checkout                                        | `/checkout` (`/cart` redirects here)                             |
| `Invoice`                     | `src/app/invoice/`              | Order invoice                                            | `/invoice`                                                       |
| `GlobalCuisineComponent`      | `src/app/global-cuisine/`       | Cuisines and all customer recipes                        | `/global-cuisine`                                                |
| `NutritionPage`               | `src/app/nutrition-page/`       | Customer nutrition guide                                 | `/nutrition`                                                     |
| `ContactComponent`            | `src/app/contact/`              | Public contact/inquiry                                   | `/contact`                                                       |
| `FeedbackComponent`           | `src/app/feedback/`             | Customer feedback                                        | `/feedback`; also embedded in Contact                            |
| `Login`                       | `src/app/login/`                | Customer, admin, delivery, supplier, and finance sign-in | `/login` and portal-specific login paths                         |
| `Register`                    | `src/app/register/`             | Customer and delivery-partner registration               | `/register`, `/delivery-register`                                |
| `AdminDashboard`              | `src/app/admin-dasboard/`       | Admin operations                                         | `/admin` (admin guard)                                           |
| `InventoryManagement`         | `src/app/inventory-management/` | Admin inventory operations                               | `/inventory` (admin guard)                                       |
| `Stock`                       | `src/app/stock/`                | Admin stock and audits                                   | `/stock` (admin guard)                                           |
| `PurchaseManagement`          | `src/app/purchase-management/`  | Admin purchasing                                         | `/purchase` (admin guard)                                        |
| `SupplierManagementComponent` | `src/app/supplier-management/`  | Admin supplier hub                                       | Embedded in AdminDashboard; `/admin/suppliers` also routes to it |
| `UserDashboard`               | `src/app/user-dashboard/`       | Customer account and orders                              | `/user` (user guard)                                             |
| `DeliveryDashboard`           | `src/app/delivery-dashboard/`   | Delivery partner operations                              | `/delivery` (delivery guard)                                     |
| `DeliveryStatus`              | `src/app/delivery-status/`      | Delivery application status                              | `/delivery-status` (allows unapproved applicants)                |
| `SupplierPortalComponent`     | `src/app/supplier-portal/`      | Supplier operations                                      | `/supplier` (supplier guard)                                     |
| `SupplierMapComponent`        | `src/app/supplier-map/`         | Public supplier discovery                                | `/suppliers`                                                     |
| `FinanceDashboard`            | `src/app/finance-dashboard/`    | CFO, accountant, and auditor dashboards                  | `/finance` and role-specific finance paths                       |
| `SettingsComponent`           | `src/app/settings/`             | Theme, currency, and shopping preferences                | `/settings`                                                      |

## Shared or embedded components

| Component          | Current location       | Usage                                          |
| ------------------ | ---------------------- | ---------------------------------------------- |
| `NavbarComponent`  | `src/app/navbar/`      | Imported by storefront and content pages       |
| `CartDialog`       | `src/app/cart-dialog/` | Embedded in catalogue/product interactions     |
| `ReviewsComponent` | `src/app/reviews/`     | Embedded in ProductDetail; no standalone route |
| `ChatbotComponent` | `src/app/chatbot/`     | App shell                                      |
| `TrolleyCursor`    | `src/app/cursor/`      | App shell                                      |
| `HeroTrolley3d`    | `src/app/home-page/`   | Home page visual                               |

## Services, guards, and data types

- Services in `src/app/services/`: API, auth, cart, invoice PDF, product, purchase/inventory, recipe, review, settings, supplier, theme, and wishlist.
- `CursorService` is in `src/app/cursor/`.
- `AuthGuard` is in `src/app/guards/auth-guard.ts`; `auth.guard.ts` is a compatibility re-export.
- Domain interfaces/types are mostly colocated with the corresponding service or page. No standalone models folder exists.
- Unit specs exist for the root app, multiple routed components, guards, and core data services. A successful full test run is blocked by the baseline compile gaps listed in [the audit](./PROJECT_AUDIT.md).

## Duplicate and unused-file review

- No exact duplicate routed page was identified. The customer `Inventory` catalogue and admin `InventoryManagement` page serve different purposes.
- The two auth/guard filename pairs are re-export/implementation pairs, not duplicate implementations.
- `ReviewsComponent` has no URL of its own but is actively used by ProductDetail, so it is not unused.
- No deletion is recommended based on this inspection.
