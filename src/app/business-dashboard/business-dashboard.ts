import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { PermissionAction, RbacModule, RbacService, RBAC_MODULES } from '../services/rbac.service';

@Component({
  selector: 'app-business-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './business-dashboard.html',
  styleUrl: './business-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessDashboard {
  private readonly auth = inject(AuthService);
  private readonly rbac = inject(RbacService);

  readonly currentUser = computed(() => this.auth.currentUser());
  readonly role = computed(() => this.rbac.currentRoleDefinition());
  readonly roleName = computed(() => this.rbac.getRoleName(this.currentUser()?.role));
  readonly navigation = computed(() => this.rbac.navigationFor(this.currentUser()?.role));
  readonly responsibilityCards = computed(() => {
    const role = this.currentUser()?.role;
    if (!role) return [];
    const cards: Record<string, Array<{ label: string; detail: string }>> = {
      'super-admin': [
        { label: 'Governance', detail: 'Manage roles, users, permissions, settings and sensitive approvals.' },
        { label: 'Oversight', detail: 'Review audit logs and authorized business activity across all modules.' },
      ],
      admin: [
        { label: 'Operations', detail: 'Manage products, customers, suppliers, employees, orders and inventory.' },
        { label: 'Business Reports', detail: 'Review operational performance and support approved workflows.' },
      ],
      'finance-manager': [
        { label: 'Financial Control', detail: 'Review sales, purchases, payables, receivables and cash flow.' },
        { label: 'Approvals', detail: 'Approve financial operations and review debit and credit notes.' },
      ],
      accounts: [
        { label: 'Accounting', detail: 'Manage sales and purchase invoices, payments and outstanding balances.' },
        { label: 'Reconciliation', detail: 'Reconcile transactions and prepare debit and credit notes.' },
      ],
      'hr-manager': [
        { label: 'People', detail: 'Manage employee records, departments and joining information.' },
        { label: 'HR Operations', detail: 'Review attendance, leave and payroll through authorized reports.' },
      ],
      'purchase-manager': [
        { label: 'Procurement', detail: 'Manage purchase orders, suppliers and purchase invoices.' },
        { label: 'Payments & Returns', detail: 'Review supplier payments, purchase returns and debit notes.' },
      ],
      'sales-manager': [
        { label: 'Sales', detail: 'Monitor customer orders, sales invoices and performance.' },
        { label: 'Returns & Support', detail: 'Manage sales returns, credit notes and customer inquiries.' },
      ],
      'store-keeper': [
        { label: 'Warehouse', detail: 'Receive and issue stock and record warehouse movements.' },
        { label: 'Stock Accuracy', detail: 'Check product quantities, damaged goods and expiry status.' },
      ],
      'inventory-controller': [
        { label: 'Inventory Control', detail: 'Monitor movements, reorder levels and low-stock alerts.' },
        { label: 'Reconciliation', detail: 'Review valuations, adjustments and inventory reports.' },
      ],
      'inquiry-support': [
        { label: 'Customer Support', detail: 'Assign and resolve inquiries and customer complaints.' },
        { label: 'Communication', detail: 'Update status and preserve customer inquiry history.' },
      ],
      'internal-auditor': [
        { label: 'Read-Only Audit', detail: 'Review business transactions, approvals and data changes.' },
        { label: 'Audit Reporting', detail: 'Export authorized audit findings and report exceptions.' },
      ],
      'external-auditor': [
        { label: 'Authorized Records', detail: 'Review authorized financial statements and invoice history.' },
        { label: 'Document Export', detail: 'Export only records explicitly permitted for audit.' },
      ],
      'compliance-officer': [
        { label: 'Compliance', detail: 'Monitor policy violations, approval history and exceptions.' },
        { label: 'Oversight', detail: 'Review user activity and generate compliance reports.' },
      ],
      'report-viewer': [
        { label: 'Reporting', detail: 'Review authorized sales, purchase, inventory and financial reports.' },
        { label: 'Read-Only Access', detail: 'Exports are available only where report permissions are granted.' },
      ],
      employee: [
        { label: 'Personal Workspace', detail: 'View profile, attendance, assigned tasks and notifications.' },
        { label: 'Leave & Salary', detail: 'Submit requests and view salary information only when authorized.' },
      ],
    };
    return cards[role] ?? [
      { label: 'Role Workspace', detail: 'Use only the modules shown by your assigned permissions.' },
      { label: 'Activity', detail: 'Record and review role-appropriate business activity.' },
    ];
  });
  readonly modules = computed(() => {
    const role = this.currentUser()?.role;
    return RBAC_MODULES.filter((module) => this.rbac.hasPermission(role, module, 'read')).map((module) => ({
      name: module,
      actions: (['create', 'update', 'delete', 'approve', 'export'] as PermissionAction[])
        .filter((action) => this.rbac.hasPermission(role, module, action)),
      path: this.pathForModule(module),
    }));
  });

  private pathForModule(module: RbacModule): string {
    const item = this.navigation().find((navigation) => navigation.module === module);
    return item?.path ?? '/business-dashboard';
  }

  logout(): void {
    this.auth.logout();
  }
}
