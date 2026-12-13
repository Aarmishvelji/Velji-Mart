import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { HomePage } from './home-page/home-page';
import { SplashScreen } from './splash/splash';
import { Welcome } from './welcome/welcome';

export const routes: Routes = [
  { path: '', component: SplashScreen, pathMatch: 'full' },
  { path: 'welcome', component: Welcome },
  { path: 'home', component: HomePage },
  {
    path: 'prices',
    loadComponent: () => import('./government-prices/government-prices').then((m) => m.GovernmentPrices),
  },
  { path: 'admin/prices', redirectTo: 'admin/global-pricing', pathMatch: 'full' },
  {
    path: 'shop',
    loadComponent: () => import('./inventory/inventory').then((m) => m.Inventory),
  },
  {
    path: 'categories',
    redirectTo: 'shop',
    pathMatch: 'full',
  },
  {
    path: 'sales',
    loadComponent: () => import('./sales/sales').then((m) => m.Sales),
  },
  {
    path: 'recipes',
    redirectTo: 'global-cuisine',
    pathMatch: 'full',
  },
  {
    path: 'monthly-packages',
    loadComponent: () => import('./monthly-packages/monthly-packages').then((m) => m.MonthlyPackages),
  },
  {
    path: 'suppliers',
    loadComponent: () => import('./supplier-map/supplier-map').then((m) => m.SupplierMapComponent),
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact').then((m) => m.ContactComponent),
  },
  {
    path: 'feedback',
    loadComponent: () => import('./feedback/feedback').then((m) => m.FeedbackComponent),
  },
  {
    path: 'nutrition',
    loadComponent: () => import('./nutrition-page/nutrition-page').then((m) => m.NutritionPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'delivery-login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
    data: { portal: 'delivery' },
  },
  {
    path: 'supplier-login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
    data: { portal: 'supplier' },
  },
  {
    path: 'admin-login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
    data: { portal: 'admin' },
  },
  {
    path: 'finance-login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
    data: { portal: 'finance' },
  },
  {
    path: 'staff-login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
    data: { portal: 'staff' },
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register').then((m) => m.Register),
  },
  {
    path: 'delivery-register',
    loadComponent: () => import('./register/register').then((m) => m.Register),
    data: { role: 'delivery-partner' },
  },
  {
    path: 'inventory',
    loadComponent: () => import('./inventory-management/inventory-management').then((m) => m.InventoryManagement),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Inventory', action: 'read' } },
  },
  {
    path: 'stock',
    loadComponent: () => import('./stock/stock').then((m) => m.Stock),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Inventory', action: 'read' } },
  },
  {
    path: 'sale-stock',
    redirectTo: 'stock',
    pathMatch: 'full',
  },
  {
    path: 'purchase',
    loadComponent: () => import('./purchase-management/purchase-management').then((m) => m.PurchaseManagement),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Purchases', action: 'read' } },
  },
  { path: 'cart', redirectTo: 'checkout', pathMatch: 'full' },
  {
    path: 'wishlist',
    loadComponent: () => import('./wishlist/wishlist').then((m) => m.Wishlist),
  },
  {
    path: 'checkout',
    loadComponent: () => import('./checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'invoice',
    loadComponent: () => import('./invoice/invoice').then((m) => m.Invoice),
  },
  {
    path: 'product/:id',
    loadComponent: () => import('./product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
    path: 'admin/global-pricing',
    loadComponent: () => import('./global-pricing/global-pricing').then((m) => m.GlobalPricing),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Government Pricing', action: 'read' }, businessOnly: true },
  },
  {
    path: 'admin/price-management',
    loadComponent: () =>
      import('./bulk-price-management/bulk-price-management').then(
        (m) => m.BulkPriceManagementComponent
      ),
    canActivate: [AuthGuard],
    data: { roles: ['admin', 'super-admin'] },
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin-dasboard/admin-dasboard').then((m) => m.AdminDashboard),
    canActivate: [AuthGuard],
    data: { roles: ['admin', 'super-admin'] },
  },
  {
    path: 'admin/suppliers',
    loadComponent: () => import('./supplier-management/supplier-management').then((m) => m.SupplierManagementComponent),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Suppliers', action: 'read' } },
  },
  {
    path: 'business-dashboard',
    loadComponent: () => import('./business-dashboard/business-dashboard').then((m) => m.BusinessDashboard),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Dashboard', action: 'read' }, businessOnly: true },
  },
  {
    path: 'access-control',
    loadComponent: () => import('./access-control/access-control').then((m) => m.AccessControl),
    canActivate: [AuthGuard],
    data: { role: 'super-admin', permission: { module: 'Roles', action: 'read' } },
  },
  {
    path: 'role-management',
    loadComponent: () => import('./role-management/role-management').then((m) => m.RoleManagement),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Users', action: 'read' }, businessOnly: true },
  },
  {
    path: 'audit-log',
    loadComponent: () => import('./audit-log/audit-log').then((m) => m.AuditLog),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Audit', action: 'read' }, businessOnly: true },
  },
  {
    path: 'hr/dashboard',
    loadComponent: () => import('./hr/dashboard/hr-dashboard.component').then((m) => m.HrDashboardComponent),
    canActivate: [AuthGuard],
    data: { permission: { module: 'HR', action: 'read' } },
  },
  {
    path: 'hr/management',
    loadComponent: () => import('./hr/hr-management/hr-management.component').then((m) => m.HrManagementComponent),
    canActivate: [AuthGuard],
    data: { permission: { module: 'HR', action: 'update' } },
  },
  {
    path: 'hr/users',
    loadComponent: () => import('./hr/user-management/hr-user-management.component').then((m) => m.HrUserManagementComponent),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Users', action: 'read' } },
  },
  {
    path: 'hr/employees',
    loadComponent: () => import('./hr/employee-management/employee-management.component').then((m) => m.EmployeeManagementComponent),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Employees', action: 'read' } },
  },
  {
    path: 'hr/reporting',
    loadComponent: () => import('./hr/reporting/hr-reporting.component').then((m) => m.HrReportingComponent),
    canActivate: [AuthGuard],
    data: { permission: { module: 'HR', action: 'read' } },
  },
  {
    path: 'user',
    loadComponent: () => import('./user-dashboard/user-dashboard').then((m) => m.UserDashboard),
    canActivate: [AuthGuard],
    data: { roles: ['user', 'customer'] },
  },
  {
    path: 'delivery',
    loadComponent: () => import('./delivery-dashboard/delivery-dashboard').then((m) => m.DeliveryDashboard),
    canActivate: [AuthGuard],
    data: { role: 'delivery-partner' },
  },
  {
    path: 'delivery-status',
    loadComponent: () => import('./delivery-status/delivery-status').then((m) => m.DeliveryStatus),
    canActivate: [AuthGuard],
    data: { role: 'delivery-partner', allowUnapproved: true },
  },
  {
    path: 'supplier',
    loadComponent: () => import('./supplier-portal/supplier-portal').then((m) => m.SupplierPortalComponent),
    canActivate: [AuthGuard],
    data: { role: 'supplier' },
  },
  {
    path: 'finance',
    loadComponent: () => import('./finance-dashboard/finance-dashboard').then((m) => m.FinanceDashboard),
    canActivate: [AuthGuard],
    data: { permission: { module: 'Finance', action: 'read' } },
  },
  {
    path: 'finance/cfo',
    loadComponent: () => import('./finance-dashboard/finance-dashboard').then((m) => m.FinanceDashboard),
    canActivate: [AuthGuard],
    data: { role: 'cfo' },
  },
  {
    path: 'finance/accountant',
    loadComponent: () => import('./finance-dashboard/finance-dashboard').then((m) => m.FinanceDashboard),
    canActivate: [AuthGuard],
    data: { role: 'accountant' },
  },
  {
    path: 'finance/auditor',
    loadComponent: () => import('./finance-dashboard/finance-dashboard').then((m) => m.FinanceDashboard),
    canActivate: [AuthGuard],
    data: { role: 'auditor' },
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings/settings').then((m) => m.SettingsComponent),
  },
  {
    path: 'global-cuisine',
    loadComponent: () => import('./global-cuisine/global-cuisine').then((m) => m.GlobalCuisineComponent),
  },
  {
    path: 'plants',
    loadComponent: () => import('./plants/plants').then((m) => m.PlantsComponent),
  },
  {
    path: 'dairy-hub',
    loadComponent: () => import('./dairy-hub/dairy-hub').then((m) => m.DairyHubComponent),
  },
  {
    path: 'sunnah-recipes',
    loadComponent: () => import('./sunnah-recipes/sunnah-recipes').then((m) => m.SunnahRecipesComponent),
  },
  {
    path: 'pakistani-desserts',
    loadComponent: () => import('./pakistani-desserts/pakistani-desserts').then((m) => m.PakistaniDessertsComponent),
  },
  {
    path: 'atta-bakery',
    loadComponent: () => import('./atta-bakery/atta-bakery').then((m) => m.AttaBakeryComponent),
  },
  { path: '**', redirectTo: 'home' },
];
