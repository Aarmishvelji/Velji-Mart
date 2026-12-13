import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hr-management',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="module-page">
      <div class="module-header">
        <h2 style="color:#4a148c"><i class="bi bi-diagram-3-fill"></i> HR Management</h2>
        <a routerLink="/hr/dashboard" class="btn btn-outline"><i class="bi bi-arrow-left"></i> Dashboard</a>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3 class="mb-16"><i class="bi bi-calendar-check-fill"></i> Leave Management</h3>
          <table class="data-table">
            <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Status</th></tr></thead>
            <tbody>
              @for (l of leaves; track l.emp) {
                <tr>
                  <td class="fw-semibold">{{ l.emp }}</td>
                  <td>{{ l.type }}</td>
                  <td class="text-sm">{{ l.from }}</td>
                  <td class="text-sm">{{ l.to }}</td>
                  <td><span class="badge" [class.badge-warning]="l.status==='Pending'" [class.badge-success]="l.status==='Approved'" [class.badge-danger]="l.status==='Rejected'">{{ l.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="card">
          <h3 class="mb-16"><i class="bi bi-clock-history"></i> Attendance Summary</h3>
          <table class="data-table">
            <thead><tr><th>Department</th><th>Present</th><th>Absent</th><th>Late</th></tr></thead>
            <tbody>
              @for (a of attendance; track a.dept) {
                <tr>
                  <td class="fw-semibold">{{ a.dept }}</td>
                  <td><span class="badge badge-success">{{ a.present }}</span></td>
                  <td><span class="badge badge-danger">{{ a.absent }}</span></td>
                  <td><span class="badge badge-warning">{{ a.late }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="card">
          <h3 class="mb-16"><i class="bi bi-cash-coin"></i> Payroll Summary</h3>
          <table class="data-table">
            <thead><tr><th>Month</th><th>Employees</th><th>Total (PKR)</th><th>Status</th></tr></thead>
            <tbody>
              @for (p of payroll; track p.month) {
                <tr>
                  <td class="fw-semibold">{{ p.month }}</td>
                  <td>{{ p.employees }}</td>
                  <td class="fw-semibold">Rs. {{ p.total | number }}</td>
                  <td><span class="badge" [class.badge-success]="p.status==='Paid'" [class.badge-warning]="p.status==='Pending'">{{ p.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="card">
          <h3 class="mb-16"><i class="bi bi-briefcase-fill"></i> Job Openings</h3>
          @for (j of jobs; track j.title) {
            <div style="padding:12px;border:1px solid #e0e0e0;border-radius:9px;margin-bottom:10px">
              <div class="fw-semibold">{{ j.title }}</div>
              <div class="text-muted">{{ j.dept }} &bull; {{ j.type }}</div>
              <span class="badge badge-info" style="margin-top:6px">{{ j.applicants }} applicants</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [],
})
export class HrManagementComponent {
  leaves = [
    { emp:'Nida Shah',    type:'Sick Leave',   from:'2026-11-18', to:'2026-11-20', status:'Approved' },
    { emp:'Bilal Hassan', type:'Annual Leave',  from:'2026-11-25', to:'2026-11-28', status:'Pending'  },
    { emp:'Kamil Farooq', type:'Casual Leave',  from:'2026-11-21', to:'2026-11-21', status:'Pending'  },
  ];
  attendance = [
    { dept:'Administration',  present:6, absent:0, late:1 },
    { dept:'Finance',         present:7, absent:1, late:0 },
    { dept:'Operations',      present:11,absent:1, late:2 },
    { dept:'Warehouse',       present:6, absent:1, late:0 },
    { dept:'Delivery',        present:5, absent:1, late:1 },
  ];
  payroll = [
    { month:'November 2026', employees:47, total:1850000, status:'Pending' },
    { month:'October 2026',  employees:45, total:1780000, status:'Paid'    },
    { month:'September 2026',employees:45, total:1780000, status:'Paid'    },
  ];
  jobs = [
    { title:'Warehouse Supervisor',  dept:'Warehouse',  type:'Full-time', applicants: 8  },
    { title:'Delivery Driver',        dept:'Delivery',   type:'Full-time', applicants: 15 },
    { title:'Customer Service Rep',  dept:'Customer Svc',type:'Part-time', applicants: 6  },
    { title:'Accounts Officer',      dept:'Finance',    type:'Full-time', applicants: 12 },
    { title:'IT Support Technician', dept:'IT',         type:'Contract',  applicants: 4  },
  ];
}
