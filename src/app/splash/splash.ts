import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, normalizeUserRole } from '../services/auth.service';
import { RbacService } from '../services/rbac.service';

@Component({
  selector: 'app-splash',
  templateUrl: './splash.html',
  styleUrl: './splash.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SplashScreen implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly rbac = inject(RbacService);
  private readonly router = inject(Router);
  private transitionTimer: ReturnType<typeof setTimeout> | undefined;

  ngOnInit(): void {
    const destination = this.getDestination();
    this.transitionTimer = setTimeout(() => {
      void this.router.navigateByUrl(destination);
    }, 350);
  }

  ngOnDestroy(): void {
    if (this.transitionTimer !== undefined) {
      clearTimeout(this.transitionTimer);
    }
  }

  private getDestination(): string {
    const user = this.auth.getCurrentUser();
    if (!user) return '/login';

    const role = normalizeUserRole(user.role);
    switch (role) {
      case 'super-admin':
        return '/business-dashboard';
      case 'admin':
        return '/admin';
      case 'user':
      case 'customer':
        return '/user';
      case 'delivery-partner':
        return user.applicationStatus === 'Approved' ? '/delivery' : '/delivery-status';
      case 'supplier':
        return '/supplier';
      case 'cfo':
        return '/finance/cfo';
      case 'accountant':
        return '/finance/accountant';
      case 'auditor':
        return '/finance/auditor';
      default:
        return this.rbac.dashboardPath(role);
    }
  }
}
