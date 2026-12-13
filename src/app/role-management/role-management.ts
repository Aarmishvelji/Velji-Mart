import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService, StoredUser, UserRole } from '../services/auth.service';
import { AuditService } from '../services/audit.service';
import { BUSINESS_ROLES } from '../services/rbac.service';

@Component({
  selector: 'app-role-management',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './role-management.html',
  styleUrl: './role-management.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleManagement {
  readonly auth = inject(AuthService);
  private readonly audit = inject(AuditService);
  readonly roles = BUSINESS_ROLES;
  readonly users = signal<StoredUser[]>(this.auth.getAllManagedUsers());
  readonly status = signal('');
  readonly error = signal('');
  username = '';
  email = '';
  password = '';
  fullName = '';
  role: UserRole = 'employee';

  refresh(): void {
    this.users.set(this.auth.getAllManagedUsers());
  }

  async createUser(): Promise<void> {
    this.status.set('');
    this.error.set('');
    const created = await this.auth.createManagedUser(
      this.username,
      this.email,
      this.password,
      this.role,
      this.fullName
    );
    if (!created) {
      this.error.set('Enter valid unique account details. Administrators cannot create Super Admin or Admin accounts.');
      return;
    }
    this.audit.record('Create', 'Users', this.username, undefined, { role: this.role, isActive: true });
    this.status.set('User account created.');
    this.username = '';
    this.email = '';
    this.password = '';
    this.fullName = '';
    this.role = 'employee';
    this.refresh();
  }

  changeRole(user: StoredUser, event: Event): void {
    const role = (event.target as HTMLSelectElement).value as UserRole;
    if (!this.auth.setManagedUserRole(user.username, role)) {
      this.error.set('This role cannot be changed by the current account.');
      return;
    }
    this.audit.record('Update', 'Users', user.username, { role: user.role }, { role });
    user.role = role;
    this.status.set('User role updated.');
  }

  toggleActive(user: StoredUser): void {
    const isActive = user.isActive === false;
    if (!this.auth.setManagedUserActive(user.username, isActive)) {
      this.error.set('Account status could not be changed.');
      return;
    }
    this.audit.record('Update', 'Users', user.username, { isActive: user.isActive !== false }, { isActive });
    user.isActive = isActive;
    this.status.set(isActive ? 'Account activated.' : 'Account deactivated.');
  }

  deleteUser(user: StoredUser): void {
    if (!confirm(`Delete ${user.fullName || user.username}?`)) return;
    if (!this.auth.deleteManagedUser(user.username)) {
      this.error.set('Seeded users and privileged accounts cannot be deleted here.');
      return;
    }
    this.audit.record('Delete', 'Users', user.username, { role: user.role, isActive: user.isActive !== false });
    this.status.set('User account deleted.');
    this.refresh();
  }
}
