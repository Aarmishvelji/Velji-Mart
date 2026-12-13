import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hr-reporting',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="module-page">
      <div class="module-header">
        <h2 style="color:#4a148c"><i class="bi bi-bar-chart-fill"></i> HR Reports</h2>
        <a routerLink="/hr/dashboard" class="btn btn-outline"><i class="bi bi-arrow-left"></i> Dashboard</a>
      </div>
      <div class="reports-grid">
        @for (r of reports; track r.name) {
          <div class="report-card" [style.border-color]="r.color">
            <div class="report-icon" [style.color]="r.color"><i [class]="'bi ' + r.icon"></i></div>
            <div class="report-name">{{ r.name }}</div>
            <div class="report-desc">{{ r.desc }}</div>
            <button class="btn btn-outline report-btn" [style.border-color]="r.color" [style.color]="r.color">Generate</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`.reports-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px} .report-card{background:#fff;border-radius:12px;border:2px solid;padding:24px;display:flex;flex-direction:column;gap:10px;box-shadow:0 2px 8px rgba(0,0,0,.06)} .report-icon{font-size:36px} .report-name{font-weight:800;font-size:16px} .report-desc{color:#757575;font-size:13px;flex:1} .report-btn{margin-top:8px} @media(max-width:900px){.reports-grid{grid-template-columns:1fr}}`],
})
export class HrReportingComponent {
  reports = [
    { name:'Employee Roster',    icon:'bi-people-fill',         color:'#4a148c', desc:'Complete list of all employees with status and department.' },
    { name:'Attendance Report',  icon:'bi-clock-history',       color:'#1565c0', desc:'Daily, weekly and monthly attendance summary per department.' },
    { name:'Leave Analysis',     icon:'bi-calendar-x-fill',    color:'#e65100', desc:'Leave types, balances, and department-wise absence trends.' },
    { name:'Payroll Summary',    icon:'bi-cash-coin',           color:'#2e7d32', desc:'Monthly payroll run, gross/net salaries, deductions.' },
    { name:'Department Summary', icon:'bi-diagram-3-fill',      color:'#00695c', desc:'Headcount, vacancies, and head of department per department.' },
    { name:'Recruitment Report', icon:'bi-briefcase-fill',      color:'#c62828', desc:'Open positions, applicants, and hiring pipeline status.' },
  ];
}
