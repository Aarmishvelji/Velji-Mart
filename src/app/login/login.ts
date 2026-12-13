import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';
import { RbacService } from '../services/rbac.service';
import { AuditService } from '../services/audit.service';

export type PortalType = 'user' | 'delivery' | 'admin' | 'supplier' | 'finance' | 'staff';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly rbac = inject(RbacService);
  private readonly audit = inject(AuditService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly portal = signal<PortalType>('user');
  readonly financeRole = signal<'cfo' | 'accountant' | 'auditor'>('cfo');
  readonly staffRole = signal<UserRole>('finance-manager');
  readonly staffDemoAccounts: Array<{ role: UserRole; label: string; username: string; password: string }> = [
    { role: 'finance-manager', label: 'Finance Manager', username: 'finance.manager@veljimart.com', password: 'finance123' },
    { role: 'accounts', label: 'Accounts', username: 'accounts@veljimart.com', password: 'accounts123' },
    { role: 'hr-manager', label: 'HR Manager', username: 'hr.manager@veljimart.com', password: 'hr123' },
    { role: 'purchase-manager', label: 'Purchase Manager', username: 'purchase.manager@veljimart.com', password: 'purchase123' },
    { role: 'sales-manager', label: 'Sales Manager', username: 'sales.manager@veljimart.com', password: 'sales123' },
    { role: 'store-keeper', label: 'Store Keeper', username: 'store.keeper@veljimart.com', password: 'store123' },
    { role: 'inventory-controller', label: 'Inventory Controller', username: 'inventory.controller@veljimart.com', password: 'inventory123' },
    { role: 'inquiry-support', label: 'Inquiry / Support', username: 'support@veljimart.com', password: 'support123' },
    { role: 'internal-auditor', label: 'Internal Auditor', username: 'internal.auditor@veljimart.com', password: 'internal-audit123' },
    { role: 'external-auditor', label: 'External Auditor', username: 'external.auditor@veljimart.com', password: 'external-audit123' },
    { role: 'compliance-officer', label: 'Compliance Officer', username: 'compliance@veljimart.com', password: 'compliance123' },
    { role: 'report-viewer', label: 'Report Viewer', username: 'report.viewer@veljimart.com', password: 'reports123' },
    { role: 'employee', label: 'User / Employee', username: 'employee@veljimart.com', password: 'employee123' },
  ];

  username = '';
  password = '';
  showPassword = false;
  errorMessage = '';
  successMessage = '';
  resetMessage = '';
  isLoading = false;

  readonly portalConfig = computed(() => {
    switch (this.portal()) {
      case 'delivery':
        return {
          icon: '🛵',
          title: 'Delivery Partner Portal',
          subtitle: 'Sign in to access assigned dispatches, route & COD collection',
          placeholderId: 'Rider username or email (e.g. delivery@veljimart.com)',
          badgeClass: 'delivery',
          badgeText: 'DELIVERY PARTNER',
          registerLink: '/delivery-register',
          registerPrompt: 'Become a Delivery Partner?',
          registerText: 'Register as Rider',
        };
      case 'admin':
        return {
          icon: '🛡️',
          title: 'Admin Operations Portal',
          subtitle: 'Sign in to access Velji Mart store administration, suppliers & inventory',
          placeholderId: 'Admin username or email (e.g. aarmish@admin.com)',
          badgeClass: 'admin',
          badgeText: 'ADMINISTRATOR',
          registerLink: '/register',
          registerPrompt: 'Need an administrator account?',
          registerText: 'Contact Master Admin',
        };
      case 'supplier':
        return {
          icon: '🏢',
          title: 'Supplier Partner Portal',
          subtitle: 'Sign in to view assigned POs, dispatch orders & track payment settlements',
          placeholderId: 'Vendor username or email (e.g. supply@greenvalley.pk)',
          badgeClass: 'supplier',
          badgeText: 'SUPPLIER PARTNER',
          registerLink: '/register',
          registerPrompt: 'Want to supply natural foods to Velji Mart?',
          registerText: 'Contact Procurement',
        };
      case 'finance':
        return {
          icon: '💰',
          title: 'Finance Operations Portal',
          subtitle: 'Access CFO, accounting, and audit dashboards for financial control and approvals',
          placeholderId: 'Finance username or email (e.g. cfo@veljimart.com)',
          badgeClass: 'finance',
          badgeText: 'FINANCE TEAM',
          registerLink: '/login',
          registerPrompt: 'Need a finance account?',
          registerText: 'Request access',
        };
      case 'staff':
        return {
          icon: '🏢',
          title: 'Business Staff Portal',
          subtitle: 'Sign in to your role-specific Velji Mart operations dashboard',
          placeholderId: 'Staff username or email',
          badgeClass: 'admin',
          badgeText: 'BUSINESS ROLE',
          registerLink: '/login',
          registerPrompt: 'Need staff access?',
          registerText: 'Request access',
        };
      default:
        return {
          icon: '🛒',
          title: 'Customer Sign In',
          subtitle: 'Sign in to shop, track orders, and view past invoices',
          placeholderId: 'Username or email address (e.g. brahamdagh@user.com)',
          badgeClass: 'user',
          badgeText: 'CUSTOMER / USER',
          registerLink: '/register',
          registerPrompt: "Don't have an account?",
          registerText: 'Create Account',
        };
    }
  });

  ngOnInit(): void {
    const dataPortal = this.route.snapshot.data['portal'] as PortalType | undefined;
    const allowedPortals: PortalType[] = ['user', 'delivery', 'admin', 'supplier', 'finance', 'staff'];
    if (dataPortal && allowedPortals.includes(dataPortal)) {
      this.portal.set(dataPortal);
    } else {
      const qPortal = this.route.snapshot.queryParamMap.get('portal') as PortalType | null;
      if (qPortal && allowedPortals.includes(qPortal)) {
        this.portal.set(qPortal);
      }
    }

    const user = this.auth.getCurrentUser();
    if (user) {
      this.router.navigate([this.rbac.dashboardPath(user.role)]);
    }
  }

  setPortal(mode: PortalType): void {
    this.portal.set(mode);
    this.errorMessage = '';
    this.successMessage = '';
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  showForgotPasswordMessage(): void {
    this.resetMessage = 'Password reset is not connected to an email service yet. Please contact Velji Mart support.';
  }

  async onLogin(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';
    this.resetMessage = '';

    const id = this.username.trim();
    const pwd = this.password;

    if (!id || !pwd) {
      this.errorMessage = 'Please enter your username or email and password.';
      return;
    }

    this.isLoading = true;

    try {
      const requiredRole = this.portal() === 'delivery'
        ? 'delivery-partner'
        : this.portal() === 'admin'
          ? (id.toLowerCase() === 'superadmin' || id.toLowerCase() === 'superadmin@veljimart.com'
              ? 'super-admin'
              : 'admin')
          : this.portal() === 'supplier'
            ? 'supplier'
            : this.portal() === 'finance'
              ? this.financeRole()
              : this.portal() === 'staff'
                ? this.staffRole()
                : 'user';
      const user = await this.auth.login(id, pwd, requiredRole);
      if (!user) {
        this.errorMessage = 'Invalid credentials for this portal. Please verify your username, email, and password.';
        return;
      }

      if (user.role === 'delivery-partner' && user.applicationStatus !== 'Approved') {
        this.router.navigate(['/delivery-status']);
        return;
      }

      this.successMessage = `Welcome back, ${user.fullName || user.username}! Redirecting to dashboard...`;
      this.audit.record('Login', 'Authentication', user.username);
      await this.router.navigate([this.rbac.dashboardPath(user.role)]);
    } catch {
      this.errorMessage = 'Sign in could not be completed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  fillAdmin(): void {
    this.portal.set('admin');
    this.username = 'aarmish@admin.com';
    this.password = 'admin123';
    this.errorMessage = '';
  }

  fillSuperAdmin(): void {
    this.portal.set('admin');
    this.username = 'superadmin@veljimart.com';
    this.password = 'super-admin123';
    this.errorMessage = '';
  }

  fillUser(): void {
    this.portal.set('user');
    this.username = 'brahamdagh@user.com';
    this.password = 'user123';
    this.errorMessage = '';
  }

  fillDelivery(): void {
    this.portal.set('delivery');
    this.username = 'delivery@veljimart.com';
    this.password = 'delivery123';
    this.errorMessage = '';
  }

  fillSupplier(): void {
    this.portal.set('supplier');
    this.username = 'supply@greenvalley.pk';
    this.password = 'supplier123';
    this.errorMessage = '';
  }

  fillStaff(account: { role: UserRole; username: string; password: string }): void {
    this.portal.set('staff');
    this.staffRole.set(account.role);
    this.username = account.username;
    this.password = account.password;
    this.errorMessage = '';
  }

  fillFinance(role: 'cfo' | 'accountant' | 'auditor' = 'cfo'): void {
    this.portal.set('finance');
    this.financeRole.set(role);
    const details: Record<'cfo' | 'accountant' | 'auditor', { username: string; password: string }> = {
      cfo: { username: 'cfo@veljimart.com', password: 'cfo123' },
      accountant: { username: 'accountant@veljimart.com', password: 'accountant123' },
      auditor: { username: 'auditor@veljimart.com', password: 'auditor123' },
    };
    this.username = details[role].username;
    this.password = details[role].password;
    this.errorMessage = '';
  }
}
