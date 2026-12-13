import { TestBed } from '@angular/core/testing';
import { AuthService, UserRole } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
  });

  it('stores delivery applications as pending with a salted password hash', async () => {
    const registered = await auth.register('new-rider', 'rider@example.com', 'secret123', 'delivery-partner', {
      fullName: 'New Rider',
      phone: '+923001234567',
      cnic: '12345-1234567-1',
      homeAddress: 'Street 1',
      city: 'Karachi',
      profilePhoto: 'data:image/png;base64,abc',
      drivingLicence: 'Licence 123',
      vehicleType: 'Motorcycle (70cc / 125cc)',
      vehicleRegistration: 'ABC-123',
    });

    expect(registered).toBe(true);
    const stored = auth.getRegisteredUsers().find((user) => user.username === 'new-rider');
    expect(stored?.applicationStatus).toBe('Pending Approval');
    expect(stored?.password).toBeUndefined();
    expect(stored?.passwordHash).toMatch(/^pbkdf2\$/);
    expect(auth.getDeliveryApplications()[0]).not.toHaveProperty('passwordHash');
    const pendingRider = await auth.login('rider@example.com', 'secret123', 'delivery-partner');
    expect(pendingRider?.applicationStatus).toBe('Pending Approval');
    expect(auth.updateDeliveryApplication('new-rider', 'Approved')).toBe(false);
  }, 30000);

  it('does not allow public registration to grant privileged roles', async () => {
    const registered = await auth.register(
      'self-admin',
      'admin@example.com',
      'secret123',
      'admin' as UserRole
    );

    expect(registered).toBe(false);
    expect(auth.getRegisteredUsers()).toHaveLength(0);
  });

  it('rejects deactivated accounts and clears an existing session', async () => {
    await auth.register('inactive-employee', 'inactive@example.com', 'secret123', 'user');
    const superAdmin = await auth.login('superadmin@veljimart.com', 'super-admin123', 'super-admin');
    expect(superAdmin?.role).toBe('super-admin');
    expect(auth.setManagedUserActive('inactive-employee', false)).toBe(true);

    auth.logout();
    expect(await auth.login('inactive-employee', 'secret123', 'user')).toBeNull();
  });

  it('requires admin approval before a delivery account can be approved', async () => {
    await auth.register('new-rider', 'rider@example.com', 'secret123', 'delivery-partner', {
      fullName: 'New Rider',
      phone: '+923001234567',
      cnic: '12345-1234567-1',
      homeAddress: 'Street 1',
      city: 'Karachi',
      profilePhoto: 'data:image/png;base64,abc',
      drivingLicence: 'Licence 123',
      vehicleType: 'Motorcycle (70cc / 125cc)',
      vehicleRegistration: 'ABC-123',
    });
    const admin = await auth.login('aarmish@admin.com', 'admin123', 'admin');
    expect(admin?.role).toBe('admin');
    expect(auth.updateDeliveryApplication('new-rider', 'Approved')).toBe(true);

    auth.logout();
    const rider = await auth.login('new-rider', 'secret123', 'delivery-partner');
    expect(rider?.applicationStatus).toBe('Approved');
  }, 30000);

  it('supports a seeded local Super Admin account and protects its role management', async () => {
    const superAdmin = await auth.login(
      'superadmin@veljimart.com',
      'super-admin123',
      'super-admin'
    );

    expect(superAdmin?.role).toBe('super-admin');
    expect(await auth.createManagedUser(
      'finance-employee',
      'finance-employee@example.com',
      'strong-password',
      'accounts',
      'Finance Employee'
    )).toBe(true);

    const managed = auth.getAllManagedUsers()
      .find((user) => user.username === 'finance-employee');
    expect(managed?.role).toBe('accounts');
    expect(auth.setManagedUserActive('finance-employee', false)).toBe(true);
  }, 30000);

  it('provides local staff demo accounts for every business role selector', async () => {
    const accounts = [
      ['finance.manager@veljimart.com', 'finance123', 'finance-manager'],
      ['accounts@veljimart.com', 'accounts123', 'accounts'],
      ['hr.manager@veljimart.com', 'hr123', 'hr-manager'],
      ['purchase.manager@veljimart.com', 'purchase123', 'purchase-manager'],
      ['sales.manager@veljimart.com', 'sales123', 'sales-manager'],
      ['store.keeper@veljimart.com', 'store123', 'store-keeper'],
      ['inventory.controller@veljimart.com', 'inventory123', 'inventory-controller'],
      ['support@veljimart.com', 'support123', 'inquiry-support'],
      ['internal.auditor@veljimart.com', 'internal-audit123', 'internal-auditor'],
      ['external.auditor@veljimart.com', 'external-audit123', 'external-auditor'],
      ['compliance@veljimart.com', 'compliance123', 'compliance-officer'],
      ['report.viewer@veljimart.com', 'reports123', 'report-viewer'],
      ['employee@veljimart.com', 'employee123', 'employee'],
    ] as const;

    for (const [email, password, role] of accounts) {
      auth.logout();
      const user = await auth.login(email, password, role);
      expect(user?.role).toBe(role);
    }
  }, 30000);

  it('allows a Super Admin to delete a managed account but not protected seed accounts', async () => {
    const superAdmin = await auth.login('superadmin@veljimart.com', 'super-admin123', 'super-admin');
    expect(superAdmin?.role).toBe('super-admin');

    expect(await auth.createManagedUser(
      'temporary-user',
      'temporary@example.com',
      'temporary-password',
      'employee',
      'Temporary Employee'
    )).toBe(true);
    expect(auth.deleteManagedUser('temporary-user')).toBe(true);
    expect(auth.getRegisteredUsers().some((user) => user.username === 'temporary-user')).toBe(false);

    expect(auth.deleteManagedUser('AARMISH')).toBe(false);
  });
});
