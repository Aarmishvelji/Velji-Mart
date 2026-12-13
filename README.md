# VELJI MART

VELJI MART is an Angular 22 standalone application for grocery shopping and business operations. The existing app includes customer shopping, admin, finance, delivery, and supplier experiences.

## Project documentation

- [Project audit](./docs/PROJECT_AUDIT.md)
- [Existing components and services](./docs/EXISTING_COMPONENTS.md)
- [Route mapping](./docs/ROUTE_MAPPING.md)
- [Missing components and gaps](./docs/MISSING_COMPONENTS.md)
- [Project structure](./docs/PROJECT_STRUCTURE.md)

The root route shows a short branded splash screen, checks the current local session, then opens the appropriate portal or login page. The current authentication implementation is browser-local/demo authentication and is not a production identity provider.

## Government-notified essentials catalog

- Customer catalog: `/prices`
- Admin price management: `/admin/prices` (admin or super-admin role required)

The Karachi/Sindh essentials catalog starts with prices marked **Price Not Available / Requires Verification**. It does not seed or infer government prices. An administrator must record the notification reference, effective date, and price before a controlled item becomes orderable. Controlled selling prices are validated against the notified ceiling; market-priced products are labeled separately. Price changes retain the previous price record and date, and orders save the applicable unit price and notification reference.

This feature currently stores catalog records, uploaded notification documents (up to 2 MB), cart contents, and orders in browser local storage. The existing app authentication is demo-only; deploy a trusted backend, shared database, server-side authorization, and durable document storage before using it for real orders or official compliance.

## Development server

To start the local development server on Windows, run:

```bash
npm.cmd start
```

This runs the existing `start` script (`ng serve`). Open `http://localhost:4200/`; the app automatically reloads when source files change. `npm start` also works from Command Prompt.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
