# Route Mapping

`src/app/app.routes.ts` is the single route table. Most feature routes lazy-load standalone components; the landing and splash components are eager.

## Startup and public routes

| URL                 | Component / behavior                                                 | Access                    |
| ------------------- | -------------------------------------------------------------------- | ------------------------- |
| `/`                 | `SplashScreen`, then login or a dashboard based on the saved session | Public startup            |
| `/welcome`          | `Welcome`                                                            | Public                    |
| `/home`             | `HomePage`                                                           | Public                    |
| `/shop`             | `Inventory`                                                          | Public                    |
| `/categories`       | Redirects to `/shop`                                                 | Public                    |
| `/sales`            | `Sales`                                                              | Public                    |
| `/global-cuisine`   | `GlobalCuisineComponent` (global and traditional recipes)            | Public                    |
| `/recipes`          | Redirects to `/global-cuisine`                                       | Public compatibility URL  |
| `/monthly-packages` | `MonthlyPackages`                                                    | Public                    |
| `/suppliers`        | `SupplierMapComponent`                                               | Public                    |
| `/contact`          | `ContactComponent`                                                   | Public                    |
| `/feedback`         | `FeedbackComponent`                                                  | Public                    |
| `/nutrition`        | `NutritionPage`                                                      | Public                    |
| `/product/:id`      | `ProductDetail`                                                      | Public                    |
| `/settings`         | `SettingsComponent`                                                  | No route guard configured |

## Authentication routes

| URL                  | Component  | Portal data                   |
| -------------------- | ---------- | ----------------------------- |
| `/login`             | `Login`    | Default customer              |
| `/delivery-login`    | `Login`    | Delivery                      |
| `/supplier-login`    | `Login`    | Supplier                      |
| `/admin-login`       | `Login`    | Admin                         |
| `/finance-login`     | `Login`    | Finance                       |
| `/register`          | `Register` | Customer registration         |
| `/delivery-register` | `Register` | Delivery-partner registration |

## Account and operations routes

| URL                   | Component / behavior          | Guard                                           |
| --------------------- | ----------------------------- | ----------------------------------------------- |
| `/inventory`          | `InventoryManagement`         | `AuthGuard`, role `admin`                       |
| `/stock`              | `Stock`                       | `AuthGuard`, role `admin`                       |
| `/sale-stock`         | Redirects to `/stock`         | Inherits stock route guard                      |
| `/purchase`           | `PurchaseManagement`          | `AuthGuard`, role `admin`                       |
| `/cart`               | Redirects to `/checkout`      | Checkout has no route guard                     |
| `/checkout`           | `Checkout`                    | No route guard configured                       |
| `/wishlist`           | `Wishlist`                    | No route guard configured                       |
| `/invoice`            | `Invoice`                     | No route guard configured                       |
| `/admin`              | `AdminDashboard`              | `AuthGuard`, role `admin`                       |
| `/admin/suppliers`    | `SupplierManagementComponent` | `AuthGuard`, role `admin`                       |
| `/user`               | `UserDashboard`               | `AuthGuard`, role `user`                        |
| `/delivery`           | `DeliveryDashboard`           | `AuthGuard`, role `delivery-partner`            |
| `/delivery-status`    | `DeliveryStatus`              | `AuthGuard`, delivery role; unapproved allowed  |
| `/supplier`           | `SupplierPortalComponent`     | `AuthGuard`, role `supplier`                    |
| `/finance`            | `FinanceDashboard`            | `AuthGuard`; no required role in route metadata |
| `/finance/cfo`        | `FinanceDashboard`            | `AuthGuard`, role `cfo`                         |
| `/finance/accountant` | `FinanceDashboard`            | `AuthGuard`, role `accountant`                  |
| `/finance/auditor`    | `FinanceDashboard`            | `AuthGuard`, role `auditor`                     |
| Unknown path          | Redirects to `/home`          | Public storefront                               |

`ReviewsComponent` is embedded in ProductDetail and has no separate route. `FeedbackComponent` is both directly routed and embedded in Contact.

## Notes

- The splash redirects unrecognized or missing roles to `/login`; finance roles use their role-specific paths. Unapproved delivery partners are sent to `/delivery-status`.
- The existing `/finance` route's authorization metadata is less specific than the role-specific finance routes. Consider restricting or removing it once desired finance entry behavior is confirmed.
- Client-side guards protect navigation only; they do not replace server-side authorization.
