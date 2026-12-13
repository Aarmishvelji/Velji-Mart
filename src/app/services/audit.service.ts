import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';

export interface AuditEntry {
  id: number;
  userId: string;
  action: 'Login' | 'Logout' | 'Create' | 'Update' | 'Delete' | 'Approve' | 'Reject' | 'Export';
  module: string;
  recordId: string;
  oldValue?: unknown;
  newValue?: unknown;
  ipAddress: string;
  timestamp: string;
}

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly auth = inject(AuthService);
  private readonly storageKey = 'veljiMart.auditLog.v1';

  record(
    action: AuditEntry['action'],
    module: string,
    recordId: string,
    oldValue?: unknown,
    newValue?: unknown
  ): void {
    const current = this.auth.getCurrentUser();
    if (!current) return;
    const entries = this.getEntries();
    entries.push({
      id: entries.length ? Math.max(...entries.map((entry) => entry.id)) + 1 : 1,
      userId: current.username,
      action,
      module,
      recordId,
      oldValue,
      newValue,
      ipAddress: 'Browser session',
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(this.storageKey, JSON.stringify(entries));
  }

  getEntries(): AuditEntry[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]');
      return Array.isArray(value) ? value as AuditEntry[] : [];
    } catch (error) {
      console.warn('Velji Mart audit entries could not be read.', error);
      return [];
    }
  }

  canView(): boolean {
    const role = this.auth.getCurrentUser()?.role;
    return ['super-admin', 'admin', 'internal-auditor', 'external-auditor', 'compliance-officer', 'auditor'].includes(role ?? '');
  }
}
