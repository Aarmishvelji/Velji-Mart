import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface Employee {
  empId: string; fullName: string; email: string; phone: string;
  department: string; role: string; joinDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
}

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="module-page">
      <div class="module-header">
        <h2 style="color:#4a148c"><i class="bi bi-person-badge-fill"></i> Employee Management</h2>
        <div class="d-flex gap-8">
          <a routerLink="/hr/dashboard" class="btn btn-outline"><i class="bi bi-arrow-left"></i> Back</a>
          <button class="btn btn-primary" style="background:#4a148c" (click)="showForm.set(!showForm())">
            <i class="bi bi-plus-lg"></i> Add Employee
          </button>
        </div>
      </div>

      @if (showForm()) {
        <div class="card mb-24">
          <h3 class="mb-16">Add New Employee</h3>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Full Name *</label>
              <input class="form-control" [(ngModel)]="newName" placeholder="Full Name" /></div>
            <div class="form-group"><label class="form-label">Email *</label>
              <input type="email" class="form-control" [(ngModel)]="newEmail" /></div>
            <div class="form-group"><label class="form-label">Phone</label>
              <input class="form-control" [(ngModel)]="newPhone" /></div>
            <div class="form-group"><label class="form-label">Department *</label>
              <select class="form-control" [(ngModel)]="newDept">
                <option>Administration</option><option>Finance</option><option>HR</option>
                <option>Operations</option><option>Warehouse</option><option>Delivery</option>
                <option>Customer Service</option><option>IT</option>
              </select></div>
            <div class="form-group"><label class="form-label">Job Title</label>
              <input class="form-control" [(ngModel)]="newRole" /></div>
            <div class="form-group"><label class="form-label">Join Date</label>
              <input type="date" class="form-control" [(ngModel)]="newJoin" /></div>
          </div>
          <div class="d-flex gap-8 mt-16">
            <button class="btn btn-primary" style="background:#4a148c" (click)="addEmployee()">Save</button>
            <button class="btn btn-secondary" (click)="showForm.set(false)">Cancel</button>
          </div>
        </div>
      }

      @if (message()) {
        <div class="alert" [class.alert-success]="ok()" [class.alert-error]="!ok()">{{ message() }}</div>
      }

      <div class="card">
        <div class="d-flex" style="justify-content:space-between;align-items:center;margin-bottom:16px">
          <h3>All Employees ({{ employees().length }})</h3>
          <input class="form-control" style="width:220px" [(ngModel)]="search" placeholder="Search..." />
        </div>
        <table class="data-table">
          <thead><tr><th>EMP ID</th><th>Name</th><th>Email</th><th>Department</th><th>Role</th><th>Join Date</th><th>Status</th></tr></thead>
          <tbody>
            @for (e of filtered(); track e.empId) {
              <tr>
                <td class="fw-semibold">{{ e.empId }}</td>
                <td>{{ e.fullName }}</td>
                <td>{{ e.email }}</td>
                <td>{{ e.department }}</td>
                <td>{{ e.role }}</td>
                <td class="text-sm">{{ e.joinDate }}</td>
                <td><span class="badge" [class.badge-success]="e.status==='Active'" [class.badge-warning]="e.status==='On Leave'" [class.badge-danger]="e.status==='Inactive'">{{ e.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`.alert{padding:12px;border-radius:8px;margin-bottom:16px} .alert-success{background:#e8f5e9;color:#2e7d32} .alert-error{background:#ffebee;color:#c62828}`],
})
export class EmployeeManagementComponent implements OnInit {
  readonly showForm = signal(false);
  readonly message  = signal('');
  readonly ok       = signal(true);
  search = '';
  newName = ''; newEmail = ''; newPhone = ''; newDept = 'Operations'; newRole = '';
  newJoin = new Date().toISOString().slice(0,10);
  counter = 5;

  readonly employees = signal<Employee[]>([
    { empId:'EMP-001', fullName:'Ahmed Ali',  email:'ahmed@veljimart.com', phone:'+92300111', department:'Administration',   role:'Admin Manager',   joinDate:'2024-01-15', status:'Active'   },
    { empId:'EMP-002', fullName:'Sara Khan',  email:'sara@veljimart.com',  phone:'+92311222', department:'Finance',          role:'Finance Manager', joinDate:'2024-02-01', status:'Active'   },
    { empId:'EMP-003', fullName:'Zara Ahmed', email:'zara@veljimart.com',  phone:'+92321333', department:'HR',               role:'HR Manager',      joinDate:'2024-03-10', status:'Active'   },
    { empId:'EMP-004', fullName:'Hamid Raza', email:'hamid@veljimart.com', phone:'+92332444', department:'Operations',       role:'Operations Head', joinDate:'2024-01-20', status:'Active'   },
    { empId:'EMP-005', fullName:'Nida Shah',  email:'nida@veljimart.com',  phone:'+92343555', department:'Customer Service', role:'Inquiry Officer', joinDate:'2024-04-05', status:'On Leave' },
  ]);

  ngOnInit() {}

  filtered(): Employee[] {
    const s = this.search.toLowerCase();
    return !s ? this.employees() : this.employees().filter(e =>
      e.fullName.toLowerCase().includes(s) || e.department.toLowerCase().includes(s)
    );
  }

  addEmployee(): void {
    if (!this.newName) { this.ok.set(false); this.message.set('Full name is required.'); return; }
    this.counter++;
    this.employees.update(list => [...list, {
      empId: `EMP-00${this.counter}`, fullName: this.newName, email: this.newEmail,
      phone: this.newPhone, department: this.newDept, role: this.newRole,
      joinDate: this.newJoin, status: 'Active',
    }]);
    this.ok.set(true); this.message.set('Employee added successfully.');
    this.showForm.set(false);
    this.newName = this.newEmail = this.newPhone = this.newRole = '';
    setTimeout(() => this.message.set(''), 3000);
  }
}
