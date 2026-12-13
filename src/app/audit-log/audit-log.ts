import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuditService } from '../services/audit.service';

@Component({
  selector: 'app-audit-log',
  imports: [CommonModule, RouterLink],
  templateUrl: './audit-log.html',
  styleUrl: './audit-log.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLog {
  readonly audit = inject(AuditService);
  readonly entries = this.audit.getEntries();
}
