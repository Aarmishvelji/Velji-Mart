import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService, UserRole, normalizeUserRole } from './auth.service';

export const RBAC_MODULES = [
  'Dashboard',
  'Users',
  'Roles',
  'Permissions',
  'Products',
  'Government Pricing',
  'Customers',
  'Suppliers',
  'Employees',
  'Sales',
  'Purchases',
  'Inventory',
  'Inquiries',
  'Finance',
  'Invoices',
  'Debit Notes',
  'Credit Notes',
  'HR',
  'Audit',
  'Compliance',
  'Reports',
  'Shopping',
  'Orders',
  'Profile',
  'Attendance',
  'Tasks',
  'Notifications',
] as const;

export type RbacModule = (typeof RBAC_MODULES)[number];
export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'approve' | 'export';
export type PermissionSet = Record<PermissionAction, boolean>;
export type RolePermissionMatrix = Record<string, Record<RbacModule, PermissionSet>>;

export const BUSINESS_ROLES = [
  { id: 'super-admin', name: 'Super Admin', category: 'Management', summary: 'System governance, access control, approvals, and oversight.' },
  { id: 'admin', name: 'Admin', category: 'Management', summary: 'Manage day-to-day store operations and business records.' },
  { id: 'finance-manager', name: 'Finance Manager', category: 'Finance', summary: 'Review financial performance, cash flow, and approvals.' },
  { id: 'accounts', name: 'Accounts', category: 'Finance', summary: 'Manage invoices, payments, receivables, and reconciliation.' },
  { id: 'hr-manager', name: 'HR Manager', category: 'Human Resources', summary: 'Manage employee records, attendance, payroll, and HR reports.' },
  { id: 'purchase-manager', name: 'Purchase Manager', category: 'Operations', summary: 'Manage suppliers, purchase orders, invoices, and approvals.' },
  { id: 'sales-manager', name: 'Sales Manager', category: 'Operations', summary: 'Manage sales, customers, orders, returns, and inquiries.' },
  { id: 'store-keeper', name: 'Store Keeper', category: 'Inventory', summary: 'Receive and issue stock and record warehouse operations.' },
  { id: 'inventory-controller', name: 'Inventory Controller', category: 'Inventory', summary: 'Monitor stock movements, valuation, reconciliation, and alerts.' },
  { id: 'inquiry-support', name: 'Inquiry / Support', category: 'Customer Service', summary: 'Assign and resolve customer inquiries and complaints.' },
  { id: 'internal-auditor', name: 'Internal Auditor', category: 'Audit', summary: 'Read business records and review internal audit history.' },
  { id: 'external-auditor', name: 'External Auditor', category: 'Audit', summary: 'Read authorized financial statements and transaction records.' },
  { id: 'compliance-officer', name: 'Compliance Officer', category: 'Compliance', summary: 'Monitor policy compliance, approvals, and user activity.' },
  { id: 'report-viewer', name: 'Report Viewer', category: 'Reporting', summary: 'View permitted reports without changing business records.' },
  { id: 'employee', name: 'User / Employee', category: 'Employee', summary: 'View personal information, attendance, tasks, and notifications.' },
  { id: 'customer', name: 'Customer', category: 'Shopping', summary: 'Shop products, manage orders, and maintain a customer profile.' },
] as const;

export type BusinessRoleId = (typeof BUSINESS_ROLES)[number]['id'];

export interface PermissionRequirement {
  module: RbacModule;
  action: PermissionAction;
}

export interface RoleNavigationItem {
  label: string;
  path: string;
  module: RbacModule;
}

const PERMISSION_ACTIONS: PermissionAction[] = ['create', 'read', 'update', 'delete', 'approve', 'export'];
const STORAGE_KEY = 'veljiMart.rolePermissions.v1';

const NAVIGATION: RoleNavigationItem[] = [
  { label: 'Dashboard', path: '/business-dashboard', module: 'Dashboard' },
  { label: 'Finance', path: '/finance', module: 'Finance' },
  { label: 'Invoices', path: '/invoice', module: 'Invoices' },
  { label: 'Inventory', path: '/inventory', module: 'Inventory' },
  { label: 'Government Pricing', path: '/admin/global-pricing', module: 'Government Pricing' },
  { label: 'Purchases', path: '/purchase', module: 'Purchases' },
  { label: 'HR', path: '/hr/dashboard', module: 'HR' },
  { label: 'Reports', path: '/business-dashboard', module: 'Reports' },
  { label: 'Audit', path: '/audit-log', module: 'Audit' },
  { label: 'Role Permissions', path: '/access-control', module: 'Roles' },
  { label: 'User & Roles', path: '/role-management', module: 'Users' },
];

function emptyPermissionSet(): PermissionSet {
  return { create: false, read: false, update: false, delete: false, approve: false, export: false };
}

function createEmptyMatrix(): RolePermissionMatrix {
  const matrix: RolePermissionMatrix = {};
  for (const role of BUSINESS_ROLES) {
    const modules = {} as Record<RbacModule, PermissionSet>;
    for (const module of RBAC_MODULES) modules[module] = emptyPermissionSet();
    matrix[role.id] = modules;
  }
  for (const role of ['delivery-partner', 'supplier', 'cfo', 'accountant', 'auditor']) {
    const modules = {} as Record<RbacModule, PermissionSet>;
    for (const module of RBAC_MODULES) modules[module] = emptyPermissionSet();
    matrix[role] = modules;
  }
  return matrix;
}

function grant(
  matrix: RolePermissionMatrix,
  role: string,
  modules: RbacModule[],
  actions: PermissionAction[]
): void {
  for (const module of modules) {
    for (const action of actions) matrix[role][module][action] = true;
  }
}

function createDefaultMatrix(): RolePermissionMatrix {
  const matrix = createEmptyMatrix();
  const allModules = [...RBAC_MODULES];
  const fullAccess = [...PERMISSION_ACTIONS];
  grant(matrix, 'super-admin', allModules, fullAccess);
  grant(matrix, 'admin', allModules.filter((module) => module !== 'Roles' && module !== 'Permissions'), fullAccess);
  matrix['admin']['Government Pricing'].approve = false;

  grant(matrix, 'finance-manager', ['Dashboard', 'Finance', 'Invoices', 'Debit Notes', 'Credit Notes', 'Reports', 'Sales', 'Purchases'], ['read', 'create', 'update', 'approve', 'export']);
  grant(matrix, 'finance-manager', ['Government Pricing'], ['read', 'approve', 'export']);
  grant(matrix, 'cfo', ['Government Pricing'], ['read', 'approve', 'export']);
  grant(matrix, 'accounts', ['Dashboard', 'Invoices', 'Debit Notes', 'Credit Notes', 'Finance', 'Reports'], ['read', 'create', 'update', 'export']);
  grant(matrix, 'accounts', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'accountant', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'hr-manager', ['Dashboard', 'HR', 'Employees', 'Attendance', 'Reports'], ['read', 'create', 'update', 'export']);
  grant(matrix, 'purchase-manager', ['Dashboard', 'Purchases', 'Suppliers', 'Invoices', 'Debit Notes', 'Inventory', 'Reports'], ['read', 'create', 'update', 'approve', 'export']);
  grant(matrix, 'purchase-manager', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'sales-manager', ['Dashboard', 'Sales', 'Customers', 'Orders', 'Invoices', 'Credit Notes', 'Inquiries', 'Reports'], ['read', 'create', 'update', 'approve', 'export']);
  grant(matrix, 'sales-manager', ['Government Pricing'], ['read']);
  grant(matrix, 'store-keeper', ['Dashboard', 'Inventory', 'Products'], ['read', 'create', 'update']);
  grant(matrix, 'store-keeper', ['Government Pricing'], ['read']);
  grant(matrix, 'inventory-controller', ['Dashboard', 'Inventory', 'Products', 'Reports'], ['read', 'create', 'update', 'approve', 'export']);
  grant(matrix, 'inventory-controller', ['Government Pricing'], ['read']);
  grant(matrix, 'inquiry-support', ['Dashboard', 'Inquiries', 'Customers'], ['read', 'create', 'update']);
  grant(matrix, 'internal-auditor', ['Dashboard', 'Audit', 'Finance', 'Invoices', 'Debit Notes', 'Credit Notes', 'Sales', 'Purchases', 'Inventory', 'Users', 'Reports'], ['read', 'export']);
  grant(matrix, 'internal-auditor', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'external-auditor', ['Dashboard', 'Audit', 'Finance', 'Invoices', 'Sales', 'Purchases', 'Reports'], ['read', 'export']);
  grant(matrix, 'external-auditor', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'auditor', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'compliance-officer', ['Dashboard', 'Compliance', 'Audit', 'Users', 'Reports'], ['read', 'export']);
  grant(matrix, 'compliance-officer', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'report-viewer', ['Dashboard', 'Sales', 'Purchases', 'Inventory', 'Finance', 'Reports'], ['read', 'export']);
  grant(matrix, 'report-viewer', ['Government Pricing'], ['read', 'export']);
  grant(matrix, 'employee', ['Dashboard', 'Profile', 'Attendance', 'Tasks', 'Notifications'], ['read']);
  grant(matrix, 'employee', ['Attendance', 'Tasks'], ['create']);
  grant(matrix, 'customer', ['Shopping', 'Orders', 'Invoices', 'Profile', 'Notifications'], ['read']);
  grant(matrix, 'customer', ['Shopping', 'Orders', 'Profile'], ['create', 'update']);

  grant(matrix, 'delivery-partner', ['Dashboard', 'Orders', 'Profile', 'Notifications'], ['read', 'update']);
  grant(matrix, 'supplier', ['Dashboard', 'Purchases', 'Invoices', 'Profile'], ['read']);
  grant(matrix, 'cfo', ['Dashboard', 'Finance', 'Invoices', 'Debit Notes', 'Credit Notes', 'Reports'], ['read', 'create', 'update', 'approve', 'export']);
  grant(matrix, 'accountant', ['Dashboard', 'Finance', 'Invoices', 'Debit Notes', 'Credit Notes', 'Reports'], ['read', 'create', 'update', 'export']);
  grant(matrix, 'auditor', ['Dashboard', 'Audit', 'Finance', 'Invoices', 'Sales', 'Purchases', 'Inventory', 'Reports'], ['read', 'export']);
  return matrix;
}

@Injectable({ providedIn: 'root' })
export class RbacService {
  private readonly auth = inject(AuthService);
  private readonly permissionsState = signal<RolePermissionMatrix>(this.readPermissions());

  readonly permissions = this.permissionsState.asReadonly();
  readonly currentRole = computed(() => this.canonicalRole(this.auth.currentUser()?.role));
  readonly currentRoleDefinition = computed(() => BUSINESS_ROLES.find((role) => role.id === this.currentRole()) ?? null);

  getRoleName(role: string | UserRole | null | undefined): string {
    const canonical = this.canonicalRole(role);
    if (canonical === 'cfo') return 'CFO';
    if (canonical === 'accountant') return 'Accounts';
    if (canonical === 'auditor') return 'Internal Auditor';
    if (canonical) return BUSINESS_ROLES.find((item) => item.id === canonical)?.name ?? canonical;
    if (role === 'delivery-partner') return 'Delivery Partner';
    if (role === 'supplier') return 'Supplier';
    return 'Member';
  }

  dashboardPath(role: string | UserRole | null | undefined): string {
    switch (this.canonicalRole(role) ?? role) {
      case 'admin': return '/admin';
      case 'customer': return '/user';
      case 'delivery-partner': return '/delivery';
      case 'supplier': return '/supplier';
      case 'cfo':
      case 'accountant':
      case 'auditor': return '/finance';
      default: return '/business-dashboard';
    }
  }

  isBusinessRole(role: string | UserRole | null | undefined): boolean {
    const canonical = this.canonicalRole(role);
    return canonical !== null &&
      canonical !== 'customer' &&
      canonical !== 'delivery-partner' &&
      canonical !== 'supplier';
  }

  hasPermission(
    role: string | UserRole | null | undefined,
    module: RbacModule,
    action: PermissionAction
  ): boolean {
    const canonical = this.canonicalRole(role) ?? role;
    if (typeof canonical !== 'string' || !this.permissionsState()[canonical]?.[module]) return false;
    if ((canonical === 'internal-auditor' || canonical === 'external-auditor' || canonical === 'auditor') &&
        action !== 'read' && action !== 'export') {
      return false;
    }
    return this.permissionsState()[canonical][module][action];
  }

  navigationFor(role: string | UserRole | null | undefined): RoleNavigationItem[] {
    const canonical = this.canonicalRole(role);
    if (!canonical || canonical === 'customer') return [];
    return NAVIGATION.filter((item) => this.hasPermission(canonical, item.module, 'read'));
  }

  updatePermission(
    role: BusinessRoleId,
    module: RbacModule,
    action: PermissionAction,
    allowed: boolean
  ): boolean {
    if (this.canonicalRole(this.auth.getCurrentUser()?.role) !== 'super-admin') return false;

    const updated = structuredClone(this.permissionsState());
    updated[role][module][action] = allowed;
    if (role === 'internal-auditor' || role === 'external-auditor') {
      for (const protectedAction of PERMISSION_ACTIONS) {
        if (protectedAction !== 'read' && protectedAction !== 'export') {
          updated[role][module][protectedAction] = false;
        }
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    this.permissionsState.set(updated);
    return true;
  }

  private canonicalRole(role: string | UserRole | null | undefined): BusinessRoleId | 'delivery-partner' | 'supplier' | 'cfo' | 'accountant' | 'auditor' | null {
    const normalized = normalizeUserRole(role);
    if (!normalized) return null;
    switch (normalized) {
      case 'user': return 'customer';
      case 'finance-cfo': return 'cfo';
      case 'finance-accountant': return 'accountant';
      case 'finance-auditor': return 'auditor';
      default: return normalized as BusinessRoleId | 'delivery-partner' | 'supplier' | 'cfo' | 'accountant' | 'auditor';
    }
  }

  private readPermissions(): RolePermissionMatrix {
    const defaults = createDefaultMatrix();
    if (typeof localStorage === 'undefined') return defaults;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaults;

    let parsed: unknown;
    try {
      parsed = JSON.parse(stored);
    } catch (error) {
      console.warn('Saved role permissions are invalid; using the default permission matrix.', error);
      return defaults;
    }

    if (typeof parsed !== 'object' || parsed === null) return defaults;
    const saved = parsed as Record<string, unknown>;
    for (const [role, savedModules] of Object.entries(saved)) {
      if (!defaults[role] || typeof savedModules !== 'object' || savedModules === null) continue;
      for (const [module, savedActions] of Object.entries(savedModules)) {
        if (!RBAC_MODULES.includes(module as RbacModule) || typeof savedActions !== 'object' || savedActions === null) continue;
        for (const action of PERMISSION_ACTIONS) {
          const value = (savedActions as Record<string, unknown>)[action];
          if (typeof value === 'boolean') defaults[role][module as RbacModule][action] = value;
        }
      }
    }
    return defaults;
  }
}
