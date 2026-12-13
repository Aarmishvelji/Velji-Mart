import { TestBed } from '@angular/core/testing';
import { BUSINESS_ROLES, PermissionAction, RbacService } from './rbac.service';

describe('RbacService', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('defines each requested business role exactly once', () => {
    const ids = BUSINESS_ROLES.map((role) => role.id);
    expect(ids).toHaveLength(16);
    expect(new Set(ids).size).toBe(16);
    expect(ids).toContain('customer');
    expect(ids).toContain('employee');
  });

  it('keeps customer access to shopping separate from business dashboards', () => {
    const rbac = TestBed.inject(RbacService);

    expect(rbac.hasPermission('user', 'Shopping', 'read')).toBe(true);
    expect(rbac.hasPermission('user', 'Finance', 'read')).toBe(false);
    expect(rbac.navigationFor('customer')).toEqual([]);
    expect(rbac.isBusinessRole('customer')).toBe(false);
  });

  it('starts with the requested finance, accounts, and store permissions', () => {
    const rbac = TestBed.inject(RbacService);

    expect(rbac.hasPermission('finance-manager', 'Finance', 'approve')).toBe(true);
    expect(rbac.hasPermission('accounts', 'Invoices', 'create')).toBe(true);
    expect(rbac.hasPermission('accounts', 'Invoices', 'approve')).toBe(false);
    expect(rbac.hasPermission('store-keeper', 'Inventory', 'update')).toBe(true);
    expect(rbac.hasPermission('store-keeper', 'Inventory', 'delete')).toBe(false);
  });

  it('reserves government price approvals for finance checkers and super admins', () => {
    const rbac = TestBed.inject(RbacService);

    expect(rbac.hasPermission('admin', 'Government Pricing', 'update')).toBe(true);
    expect(rbac.hasPermission('admin', 'Government Pricing', 'approve')).toBe(false);
    expect(rbac.hasPermission('finance-manager', 'Government Pricing', 'approve')).toBe(true);
    expect(rbac.hasPermission('accountant', 'Government Pricing', 'approve')).toBe(false);
  });

  it('keeps auditor roles read-only even when saved browser permissions request writes', () => {
    const matrix = JSON.parse(JSON.stringify(TestBed.inject(RbacService).permissions()));
    matrix['internal-auditor']['Audit'].update = true;
    matrix['internal-auditor']['Audit'].delete = true;
    localStorage.setItem('veljiMart.rolePermissions.v1', JSON.stringify(matrix));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const rbac = TestBed.inject(RbacService);

    expect(rbac.hasPermission('internal-auditor', 'Audit', 'read')).toBe(true);
    expect(rbac.hasPermission('internal-auditor', 'Audit', 'update')).toBe(false);
    expect(rbac.hasPermission('internal-auditor', 'Audit', 'delete')).toBe(false);
  });

  it('allows only a super-admin session to persist permission changes', () => {
    const rbac = TestBed.inject(RbacService);
    const action: PermissionAction = 'create';
    expect(rbac.updatePermission('accounts', 'Invoices', action, false)).toBe(false);

    localStorage.setItem('authUser', JSON.stringify({
      username: 'test-super',
      email: 'super@example.com',
      role: 'super-admin',
    }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const superAdminRbac = TestBed.inject(RbacService);

    expect(superAdminRbac.updatePermission('accounts', 'Invoices', action, false)).toBe(true);
    expect(superAdminRbac.hasPermission('accounts', 'Invoices', action)).toBe(false);
  });
});
