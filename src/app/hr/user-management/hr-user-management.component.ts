import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService, type StoredUser } from '../../services/auth';

@Component({
  selector: 'app-hr-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="module-page">
      <div class="module-header">
        <h2 style="color:#4a148c"><i class="bi bi-people-fill"></i> User Overview (HR View)</h2>
        <a routerLink="/hr/dashboard" class="btn btn-outline"><i class="bi bi-arrow-left"></i> Dashboard</a>
      </div>
      <div class="card">
        <div class="d-flex" style="justify-content:space-between;align-items:center;margin-bottom:16px">
          <h3>Registered Users ({{ users().length }})</h3>
          <input class="form-control" style="width:220px" [(ngModel)]="search" placeholder="Search..." />
        </div>
        <table class="data-table">
          <thead><tr><th>Username</th><th>Full Name</th><th>Email</th><th>Role</th><th>Created</th></tr></thead>
          <tbody>
            @for (u of filtered(); track u.username) {
              <tr>
                <td class="fw-semibold">{{ u.username }}</td>
                <td>{{ u.fullName }}</td>
                <td>{{ u.email }}</td>
                <td><span class="badge badge-info">{{ u.role }}</span></td>
                <td class="text-sm text-muted">{{ u.createdAt ? (u.createdAt | date:'shortDate') : '-' }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p class="text-muted mt-16" style="font-size:12px">HR can view users. User creation and deactivation is handled by the Admin module.</p>
      </div>
    </div>
  `, styles: [`.mt-16{margin-top:16px}`],
})
export class HrUserManagementComponent implements OnInit {
  private readonly auth = inject(AuthService);
  readonly users = signal<StoredUser[]>([]);
  search = '';
  ngOnInit() { this.users.set(this.auth.getRegisteredUsers()); }
  filtered(): StoredUser[] {
    const s = this.search.toLowerCase();
    return !s ? this.users() : this.users().filter(u =>
      u.username.toLowerCase().includes(s) || u.fullName?.toLowerCase().includes(s)
    );
  }
}
