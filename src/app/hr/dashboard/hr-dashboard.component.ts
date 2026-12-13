import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { RbacService } from '../../services/rbac.service';

@Component({
  selector: 'app-hr-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './hr-dashboard.component.html',
  styleUrl: './hr-dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HrDashboardComponent implements OnInit {
  private readonly auth   = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rbac = inject(RbacService);

  readonly currentUser = computed(() => this.auth.getCurrentUser());
  readonly today = new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  readonly navItems = [
    { label: 'Dashboard',           icon: 'bi-speedometer2',      route: '/hr/dashboard' },
    { label: 'HR Management',       icon: 'bi-diagram-3-fill',    route: '/hr/management' },
    { label: 'User Management',     icon: 'bi-people-fill',       route: '/hr/users' },
    { label: 'Employee Management', icon: 'bi-person-badge-fill', route: '/hr/employees' },
    { label: 'Reporting',           icon: 'bi-bar-chart-fill',    route: '/hr/reporting' },
  ];

  readonly kpiCards = [
    { label: 'Total Employees',  value: '47', icon: 'bi-people-fill',       color: 'blue'   },
    { label: 'Active',           value: '44', icon: 'bi-person-check-fill', color: 'green'  },
    { label: 'On Leave (Today)', value: '3',  icon: 'bi-calendar-x-fill',  color: 'orange' },
    { label: 'New Hires (MTD)',  value: '2',  icon: 'bi-person-plus-fill', color: 'purple' },
    { label: 'Departments',      value: '8',  icon: 'bi-diagram-3-fill',   color: 'teal'   },
    { label: 'Open Positions',   value: '5',  icon: 'bi-briefcase-fill',   color: 'indigo' },
  ];

  readonly departments = [
    { name: 'Administration',  employees: 6,  head: 'Ahmed Ali'    },
    { name: 'Finance',         employees: 8,  head: 'Sara Khan'    },
    { name: 'HR',              employees: 4,  head: 'Zara Ahmed'   },
    { name: 'Operations',      employees: 12, head: 'Hamid Raza'   },
    { name: 'Warehouse',       employees: 7,  head: 'Bilal Hassan' },
    { name: 'Delivery',        employees: 6,  head: 'Kamil Farooq' },
    { name: 'Customer Service',employees: 3,  head: 'Nida Shah'    },
    { name: 'IT',              employees: 1,  head: 'Ali Tariq'    },
  ];

  readonly recentHires = [
    { name: 'Muhammad Raza',  role: 'Finance',  dept: 'Finance',  date: '15 Nov 2026' },
    { name: 'Fatima Malik',   role: 'HR',       dept: 'HR',       date: '10 Nov 2026' },
    { name: 'Usman Sheikh',   role: 'Delivery', dept: 'Delivery', date: '5 Nov 2026'  },
    { name: 'Aisha Siddiqui', role: 'Accounts', dept: 'Finance',  date: '1 Nov 2026'  },
  ];

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (!user || !this.rbac.hasPermission(user.role, 'HR', 'read')) {
      this.router.navigate([user ? this.rbac.dashboardPath(user.role) : '/login']);
    }
  }

  logout(): void {
    if (confirm('Sign out?')) { this.auth.logout(); this.router.navigate(['/login']); }
  }
}
