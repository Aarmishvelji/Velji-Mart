import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { AuthService, UserRole, normalizeUserRole } from '../services/auth.service';
import { PermissionRequirement, RbacService } from '../services/rbac.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rbac = inject(RbacService);

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const user = this.auth.getCurrentUser();
    const requiredRole = normalizeUserRole(route.data['role'] as UserRole | string | undefined);
    const requiredRoles = (route.data['roles'] as string[] | undefined)?.map(normalizeUserRole) ?? [];

    if (!user) {
      if (requiredRole === 'delivery-partner') {
        this.router.navigate(['/delivery-login']);
      } else if (requiredRole === 'admin') {
        this.router.navigate(['/admin-login']);
      } else if (requiredRole === 'supplier') {
        this.router.navigate(['/supplier-login']);
      } else if (requiredRole === 'cfo' || requiredRole === 'accountant' || requiredRole === 'auditor') {
        this.router.navigate(['/finance-login']);
      } else {
        this.router.navigate(['/login']);
      }
      return false;
    }

    const normalizedUserRole = normalizeUserRole(user.role) ?? user.role;

    if (
      user.role === 'delivery-partner' &&
      user.applicationStatus !== 'Approved' &&
      requiredRole === 'delivery-partner' &&
      !route.data['allowUnapproved']
    ) {
      this.router.navigate(['/delivery-status']);
      return false;
    }

    const roleAllowed = requiredRole
      ? normalizedUserRole === requiredRole
      : requiredRoles.length > 0
        ? requiredRoles.includes(normalizedUserRole)
        : true;
    const requirement = route.data['permission'] as PermissionRequirement | undefined;
    const permissionAllowed = !requirement ||
      this.rbac.hasPermission(user.role, requirement.module, requirement.action);
    const businessRouteAllowed = !route.data['businessOnly'] || this.rbac.isBusinessRole(user.role);

    if (!roleAllowed || !permissionAllowed || !businessRouteAllowed) {
      this.router.navigate([
        user.role === 'delivery-partner' && user.applicationStatus !== 'Approved'
          ? '/delivery-status'
          : this.rbac.dashboardPath(user.role),
      ]);
      return false;
    }

    return true;
  }
}
