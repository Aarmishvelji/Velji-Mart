# Project Structure

## Current structure

The app is an Angular 22 standalone application, not an NgModule-based app. Existing structure is intentionally retained to avoid breaking many relative imports and route declarations during an audit task.

```text
Velji-Mart/
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   ├── app.ts / app.html / app.css
│   │   ├── admin-dasboard/
│   │   ├── cart-dialog/
│   │   ├── chatbot/
│   │   ├── contact/ and feedback/
│   │   ├── cursor/
│   │   ├── delivery-dashboard/ and delivery-status/
│   │   ├── finance-dashboard/
│   │   ├── guards/
│   │   ├── home-page/ and welcome/
│   │   ├── inventory/ and inventory-management/
│   │   ├── invoice/ and checkout/
│   │   ├── login/ and register/
│   │   ├── monthly-packages/ and wishlist/
│   │   ├── nutrition-page/ and recipes/
│   │   ├── product-detail/ and reviews/
│   │   ├── purchase-management/ and stock/
│   │   ├── sales/
│   │   ├── services/
│   │   ├── settings/
│   │   ├── supplier-management/, supplier-map/, supplier-portal/
│   │   ├── user-dashboard/
│   │   └── splash/                 # Added for application startup
│   ├── index.html
│   ├── environments/
│   │   └── environment.ts        # Local API base URL
│   ├── main.ts
│   └── styles.css
├── angular.json
├── package.json
└── README.md
```

There are no `backend` or `database` folders. `src/environments/environment.ts` was added because `ApiService` imports it; the configured API URL is a local placeholder until a backend is supplied.

## Recommended incremental organization

Use standalone components and lazy routes, consistent with the installed Angular version. Move files only when each group can be migrated with all imports, templates, styles, tests, and routes updated together.

```text
src/app/
├── core/
│   ├── auth/                 # AuthService and auth types
│   ├── guards/               # AuthGuard
│   └── services/             # API and app-wide services
├── shared/
│   ├── components/           # Navbar, cart dialog, chatbot, cursor, reviews
│   ├── directives/
│   └── pipes/
├── layouts/                  # Add only when route groups share layout behavior
├── features/
│   ├── auth/                 # Login and registration
│   ├── splash/
│   ├── storefront/           # Home, catalogue, product, cart, checkout
│   ├── dashboards/
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── delivery/
│   │   ├── finance/
│   │   └── supplier/
│   ├── sales/
│   ├── purchasing/
│   ├── inventory/
│   ├── suppliers/
│   ├── recipes/
│   ├── nutrition/
│   └── support/              # Contact, feedback, reviews
├── app.routes.ts
└── app.config.ts
```

Business feature areas listed in the original proposal but not currently implemented should be added only after their requirements and dashboard ownership are confirmed. Keep `admin` catalogue operations separate from customer product browsing; these are not duplicates.
