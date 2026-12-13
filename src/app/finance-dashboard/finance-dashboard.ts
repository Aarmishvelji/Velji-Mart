import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, normalizeUserRole } from '../services/auth.service';
import { RbacService } from '../services/rbac.service';

type FinanceRole =
  | 'cfo'
  | 'accountant'
  | 'auditor'
  | 'finance-manager'
  | 'accounts'
  | 'internal-auditor'
  | 'external-auditor'
  | 'admin'
  | 'super-admin';
type FinanceMenu = 'overview' | 'approvals' | 'cashflow' | 'audit';

@Component({
  selector: 'app-finance-dashboard',
  imports: [CommonModule],
  templateUrl: './finance-dashboard.html',
  styleUrl: './finance-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinanceDashboard {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rbac = inject(RbacService);

  readonly activeMenu = signal<FinanceMenu>('overview');

  readonly currentRole = computed<FinanceRole>(() => {
    const normalizedRole = normalizeUserRole(this.auth.getCurrentUser()?.role ?? 'cfo');
    switch (normalizedRole) {
      case 'accountant':
      case 'accounts':
        return 'accountant';
      case 'auditor':
      case 'internal-auditor':
      case 'external-auditor':
        return 'auditor';
      case 'finance-manager':
        return 'finance-manager';
      case 'admin':
      case 'super-admin':
        return normalizedRole;
      default:
        return 'cfo';
    }
  });

  readonly pageTitle = computed(() => {
    const map: Record<FinanceRole, string> = {
      cfo: 'CFO Dashboard',
      accountant: 'Accountant Dashboard',
      auditor: 'Internal Auditor Dashboard',
      'finance-manager': 'Finance Manager Dashboard',
      accounts: 'Accounts Dashboard',
      'internal-auditor': 'Internal Auditor Dashboard',
      'external-auditor': 'External Auditor Dashboard',
      admin: 'Financial Overview',
      'super-admin': 'Financial Overview',
    };
    return map[this.currentRole()];
  });

  readonly menuItems: Array<{ key: FinanceMenu; label: string; icon: string }> = [
    { key: 'overview', label: 'Overview', icon: 'bi-grid-1x2-fill' },
    { key: 'approvals', label: 'Approvals', icon: 'bi-check2-circle' },
    { key: 'cashflow', label: 'Cash Flow', icon: 'bi-wallet2' },
    { key: 'audit', label: 'Audit', icon: 'bi-shield-check' },
  ];

  readonly stats = computed(() => {
    const role = this.currentRole();
    if (role === 'accountant') {
      return [
        { label: 'Today\'s Transactions', value: '1,248', tone: 'blue', icon: 'bi-arrow-left-right' },
        { label: 'Daily Sales', value: 'Rs. 4.1M', tone: 'green', icon: 'bi-currency-dollar' },
        { label: 'Pending Vouchers', value: '42', tone: 'orange', icon: 'bi-receipt' },
        { label: 'Cash Balance', value: 'Rs. 2.8M', tone: 'teal', icon: 'bi-piggy-bank' },
      ];
    }

    if (role === 'auditor' || role === 'internal-auditor' || role === 'external-auditor') {
      return [
        { label: 'Pending Verification', value: '58', tone: 'indigo', icon: 'bi-search' },
        { label: 'Transactions Verified', value: '94%', tone: 'green', icon: 'bi-check-circle' },
        { label: 'Audit Exceptions', value: '12', tone: 'red', icon: 'bi-exclamation-triangle' },
        { label: 'Stock Variance', value: 'Rs. 610K', tone: 'amber', icon: 'bi-box-seam' },
      ];
    }

    return [
      { label: 'Total Revenue', value: 'Rs. 137.6M', tone: 'green', icon: 'bi-graph-up-arrow' },
      { label: 'Gross Profit', value: 'Rs. 41.8M', tone: 'blue', icon: 'bi-wallet2' },
      { label: 'Net Profit', value: 'Rs. 23.4M', tone: 'purple', icon: 'bi-bar-chart' },
      { label: 'Cash in Hand', value: 'Rs. 8.5M', tone: 'teal', icon: 'bi-cash-stack' },
    ];
  });

  readonly monthlyRevenue = [32, 41, 38, 49, 56, 61, 58, 69, 73, 82, 78, 90];
  readonly monthlyExpenses = [21, 18, 25, 29, 30, 33, 35, 32, 38, 41, 39, 46];
  readonly departmentPerformance = [
    { name: 'Sales', value: 88 },
    { name: 'Logistics', value: 67 },
    { name: 'Procurement', value: 74 },
    { name: 'Operations', value: 61 },
    { name: 'Marketing', value: 52 },
  ];

  readonly recentTransactions = [
    { ref: 'INV-10244', party: 'Banu Foods', type: 'Supplier Payment', amount: 'Rs. 520,000', status: 'Approved' },
    { ref: 'DN-3041', party: 'Ayesha Trading', type: 'Debit Note', amount: 'Rs. 89,250', status: 'Pending' },
    { ref: 'CN-2742', party: 'Hasan Retail', type: 'Credit Note', amount: 'Rs. 64,400', status: 'Cleared' },
    { ref: 'JV-8181', party: 'Internal', type: 'Journal Entry', amount: 'Rs. 180,500', status: 'Posted' },
  ];

  readonly approvals = [
    { name: 'Supplier Payment Batch 12', owner: 'Finance Manager', due: 'Today', priority: 'High' },
    { name: 'Major Expense - Marketing', owner: 'Procurement', due: 'Tomorrow', priority: 'Medium' },
    { name: 'Budget Revision Q4', owner: 'Management', due: '2 days', priority: 'High' },
  ];

  readonly auditFindings = [
    { title: 'COD Collection Difference', location: 'Karachi East', severity: 'High' },
    { title: 'Missing Supplier Invoice', location: 'Hyderabad', severity: 'Medium' },
    { title: 'Duplicate Customer Refund', location: 'Lahore', severity: 'Low' },
  ];

  readonly activityHistory = [
    'Budget reviewed and signed off for the quarter.',
    'Bank reconciliation completed for July.',
    'Supplier payment batch approved by CFO.',
    'Inventory variance report shared with operations.',
  ];

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (!user || !this.rbac.hasPermission(user.role, 'Finance', 'read')) {
      this.router.navigate([user ? this.rbac.dashboardPath(user.role) : '/login']);
    }
  }

  protected setActiveMenu(menu: FinanceMenu): void {
    this.activeMenu.set(menu);
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  protected exportReport(): void {
    alert('Report export is unavailable until a secure finance API is connected.');
  }

  protected logout(): void {
    if (confirm('Are you sure you want to log out?')) {
      this.auth.logout();
      this.router.navigate(['/login']);
    }
  }
}
