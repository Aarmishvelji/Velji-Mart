import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  BUSINESS_ROLES,
  BusinessRoleId,
  PermissionAction,
  RbacModule,
  RbacService,
  RBAC_MODULES,
} from '../services/rbac.service';
import { AuditService } from '../services/audit.service';

@Component({
  selector: 'app-access-control',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './access-control.html',
  styleUrl: './access-control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessControl {
  readonly rbac = inject(RbacService);
  private readonly audit = inject(AuditService);
  readonly roles = BUSINESS_ROLES;
  readonly modules = RBAC_MODULES;
  readonly actions: PermissionAction[] = ['read', 'create', 'update', 'delete', 'approve', 'export'];
  readonly selectedRole = signal<BusinessRoleId>('admin');
  readonly status = signal('');
  readonly error = signal('');

  readonly selectedRoleName = computed(
    () => BUSINESS_ROLES.find((role) => role.id === this.selectedRole())?.name ?? ''
  );

  allowed(module: RbacModule, action: PermissionAction): boolean {
    return this.rbac.permissions()[this.selectedRole()]?.[module]?.[action] ?? false;
  }

  update(module: RbacModule, action: PermissionAction, event: Event): void {
    this.status.set('');
    this.error.set('');
    const allowed = (event.target as HTMLInputElement).checked;
    try {
      if (!this.rbac.updatePermission(this.selectedRole(), module, action, allowed)) {
        this.error.set('Only the Super Admin role can change permissions in this prototype.');
        return;
      }
      this.audit.record(
        'Update',
        'Permissions',
        `${this.selectedRole()}:${module}:${action}`,
        { allowed: !allowed },
        { allowed }
      );
      this.status.set('Permission saved in this browser.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'The permission could not be saved.');
    }
  }
}
