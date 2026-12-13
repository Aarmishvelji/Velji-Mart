import { Injectable, computed, signal } from '@angular/core';

export type FinanceRole = 'cfo' | 'accountant' | 'auditor';
export type UserRole =
  | 'super-admin'
  | 'admin'
  | 'user'
  | 'customer'
  | 'finance-manager'
  | 'accounts'
  | 'hr-manager'
  | 'purchase-manager'
  | 'sales-manager'
  | 'store-keeper'
  | 'inventory-controller'
  | 'inquiry-support'
  | 'internal-auditor'
  | 'external-auditor'
  | 'compliance-officer'
  | 'report-viewer'
  | 'employee'
  | 'delivery-partner'
  | 'supplier'
  | FinanceRole
  | 'finance-cfo'
  | 'finance-accountant'
  | 'finance-auditor';

export function normalizeUserRole(role: string | UserRole | null | undefined): UserRole | null {
  if (!role) return null;

  switch (role.trim().toLowerCase()) {
    case 'finance-cfo':
    case 'cfo':
      return 'cfo';
    case 'finance-accountant':
    case 'accountant':
      return 'accountant';
    case 'finance-auditor':
    case 'auditor':
      return 'auditor';
    case 'delivery-partner':
      return 'delivery-partner';
    case 'supplier':
      return 'supplier';
    case 'admin':
      return 'admin';
    case 'super-admin':
    case 'customer':
    case 'accounts':
    case 'hr-manager':
    case 'purchase-manager':
    case 'sales-manager':
    case 'store-keeper':
    case 'inventory-controller':
    case 'inquiry-support':
    case 'internal-auditor':
    case 'external-auditor':
    case 'compliance-officer':
    case 'report-viewer':
    case 'employee':
      return role.trim().toLowerCase() as UserRole;
    case 'user':
      return 'user';
    default:
      return role as UserRole;
  }
}

export type DeliveryApplicationStatus = 'Pending Approval' | 'Approved' | 'Rejected';

export interface AuthUser {
  username: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  fullName?: string;
  phone?: string;
  vehicleType?: string;
  zone?: string;
  homeAddress?: string;
  city?: string;
  vehicleRegistration?: string;
  profilePhoto?: string;
  supplierId?: number;
  applicationStatus?: DeliveryApplicationStatus;
}

export interface StoredUser {
  username: string;
  email: string;
  password?: string;
  passwordHash?: string;
  role: UserRole;
  isActive?: boolean;
  fullName?: string;
  phone?: string;
  vehicleType?: string;
  zone?: string;
  cnic?: string;
  homeAddress?: string;
  city?: string;
  profilePhoto?: string;
  drivingLicence?: string;
  vehicleRegistration?: string;
  applicationStatus?: DeliveryApplicationStatus;
  supplierId?: number;
  createdAt?: string;
}

export type DeliveryApplication = Omit<StoredUser, 'password' | 'passwordHash'>;

const PASSWORD_ITERATIONS = 210_000;

async function hashPassword(password: string): Promise<string> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const hash = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PASSWORD_ITERATIONS },
    key,
    256
  );
  return `pbkdf2$${PASSWORD_ITERATIONS}$${Array.from(salt, (byte) => byte.toString(16).padStart(2, '0')).join('')}$${Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, iterationsText, saltText, expectedHash] = storedHash.split('$');
  if (algorithm !== 'pbkdf2' || !iterationsText || !saltText || !expectedHash) return false;
  const iterations = Number(iterationsText);
  if (!Number.isSafeInteger(iterations) || iterations < 1 || iterations > 1_000_000) return false;

  const salt = new Uint8Array(saltText.match(/.{2}/g)?.map((byte) => Number.parseInt(byte, 16)) ?? []);
  if (salt.length !== 16 || !/^[a-f0-9]{64}$/i.test(expectedHash)) return false;
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const hash = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256
  );
  const actualHash = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return actualHash === expectedHash.toLowerCase();
}

/**
 * Pure TypeScript SHA-256 implementation.
 * Synchronous, zero-dependency, works identically in browser, Node.js, and test runners.
 */
export function sha256Sync(ascii: string): string {
  function rightRotate(value: number, amount: number): number {
    return (value >>> amount) | (value << (32 - amount));
  }

  const words: number[] = [];
  const bytes: number[] = [];

  for (let i = 0; i < ascii.length; i++) {
    let charCode = ascii.charCodeAt(i);
    if (charCode < 0x80) {
      bytes.push(charCode);
    } else if (charCode < 0x800) {
      bytes.push(0xc0 | (charCode >> 6), 0x80 | (charCode & 0x3f));
    } else if (charCode < 0xd800 || charCode >= 0xe000) {
      bytes.push(0xe0 | (charCode >> 12), 0x80 | ((charCode >> 6) & 0x3f), 0x80 | (charCode & 0x3f));
    } else {
      i++;
      charCode = 0x10000 + (((charCode & 0x3ff) << 10) | (ascii.charCodeAt(i) & 0x3ff));
      bytes.push(
        0xf0 | (charCode >> 18),
        0x80 | ((charCode >> 12) & 0x3f),
        0x80 | ((charCode >> 6) & 0x3f),
        0x80 | (charCode & 0x3f)
      );
    }
  }

  const bitLength = bytes.length * 8;
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << ((3 - (i % 4)) * 8));
  }

  words[bytes.length >> 2] = (words[bytes.length >> 2] || 0) | (0x80 << ((3 - (bytes.length % 4)) * 8));
  words[(((bytes.length + 8) >> 6) << 4) + 15] = bitLength;

  let hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  const w = new Array(64);
  for (let b = 0; b < words.length; b += 16) {
    let [a, c, d, e, f, g, h, j] = hash;

    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        w[i] = words[b + i] | 0;
      } else {
        const gamma0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const gamma1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + gamma0 + w[i - 7] + gamma1) | 0;
      }

      const s1 = rightRotate(f, 6) ^ rightRotate(f, 11) ^ rightRotate(f, 25);
      const ch = (f & g) ^ (~f & h);
      const temp1 = (j + s1 + ch + k[i] + w[i]) | 0;
      const s0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & c) ^ (a & d) ^ (c & d);
      const temp2 = (s0 + maj) | 0;

      j = h;
      h = g;
      g = f;
      f = (e + temp1) | 0;
      e = d;
      d = c;
      c = a;
      a = (temp1 + temp2) | 0;
    }

    hash = [
      (hash[0] + a) | 0,
      (hash[1] + c) | 0,
      (hash[2] + d) | 0,
      (hash[3] + e) | 0,
      (hash[4] + f) | 0,
      (hash[5] + g) | 0,
      (hash[6] + h) | 0,
      (hash[7] + j) | 0,
    ];
  }

  return hash.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

@Injectable({
  providedIn: 'root',
})
export class Auth {}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly STORAGE_KEY = 'authUser';
  private readonly USERS_KEY = 'registeredUsers';
  private readonly DELIVERY_RATE_KEY = 'deliveryPayoutRate';

  /** Seeded demo accounts are for local development only, not production authentication. */
  private readonly DEFAULT_USERS: StoredUser[] = [
    {
      username: 'SUPERADMIN',
      email: 'superadmin@veljimart.com',
      passwordHash: sha256Sync('super-admin123'),
      role: 'super-admin',
      fullName: 'Velji Mart Super Admin',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'FINANCE',
      email: 'finance.manager@veljimart.com',
      passwordHash: sha256Sync('finance123'),
      role: 'finance-manager',
      fullName: 'Finance Manager',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'ACCOUNTS',
      email: 'accounts@veljimart.com',
      passwordHash: sha256Sync('accounts123'),
      role: 'accounts',
      fullName: 'Accounts Officer',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'HRMANAGER',
      email: 'hr.manager@veljimart.com',
      passwordHash: sha256Sync('hr123'),
      role: 'hr-manager',
      fullName: 'HR Manager',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'PURCHASE',
      email: 'purchase.manager@veljimart.com',
      passwordHash: sha256Sync('purchase123'),
      role: 'purchase-manager',
      fullName: 'Purchase Manager',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'SALES',
      email: 'sales.manager@veljimart.com',
      passwordHash: sha256Sync('sales123'),
      role: 'sales-manager',
      fullName: 'Sales Manager',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'STOREKEEPER',
      email: 'store.keeper@veljimart.com',
      passwordHash: sha256Sync('store123'),
      role: 'store-keeper',
      fullName: 'Store Keeper',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'INVENTORY',
      email: 'inventory.controller@veljimart.com',
      passwordHash: sha256Sync('inventory123'),
      role: 'inventory-controller',
      fullName: 'Inventory Controller',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'SUPPORT',
      email: 'support@veljimart.com',
      passwordHash: sha256Sync('support123'),
      role: 'inquiry-support',
      fullName: 'Inquiry and Support',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'INTERNALAUDITOR',
      email: 'internal.auditor@veljimart.com',
      passwordHash: sha256Sync('internal-audit123'),
      role: 'internal-auditor',
      fullName: 'Internal Auditor',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'EXTERNALAUDITOR',
      email: 'external.auditor@veljimart.com',
      passwordHash: sha256Sync('external-audit123'),
      role: 'external-auditor',
      fullName: 'External Auditor',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'COMPLIANCE',
      email: 'compliance@veljimart.com',
      passwordHash: sha256Sync('compliance123'),
      role: 'compliance-officer',
      fullName: 'Compliance Officer',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'REPORTVIEWER',
      email: 'report.viewer@veljimart.com',
      passwordHash: sha256Sync('reports123'),
      role: 'report-viewer',
      fullName: 'Report Viewer',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'EMPLOYEE',
      email: 'employee@veljimart.com',
      passwordHash: sha256Sync('employee123'),
      role: 'employee',
      fullName: 'Velji Mart Employee',
      isActive: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      username: 'AARMISH',
      email: 'aarmish@admin.com',
      passwordHash: 'pbkdf2$210000$104d96ea4cbd085402da4814a6645885$860bb2d0622c96b0f1c5d06bc4a4a630d995d6b3dac1023f1b39c9daaaca15b3',
      role: 'admin',
      fullName: 'Aarmish Admin',
      phone: '+92 300 0000001',
    },
    {
      username: 'BRAHAMDAGH',
      email: 'brahamdagh@user.com',
      passwordHash: 'pbkdf2$210000$0f1c23f59b3832000e23647f221f87f4$1cb0249a775fac5c764c2949cdbbe0cc9fc4795aef746d8804815860b9c9ef98',
      role: 'user',
      fullName: 'Brahamdagh Customer',
      phone: '+92 300 0000002',
    },
    {
      username: 'DELIVERY',
      email: 'delivery@veljimart.com',
      passwordHash: 'pbkdf2$210000$8db2fbac4a19ca361a47ea6db5652d8c$c22b8885ab386b8ca33c4c74ab8f710925d07de862faefbe345d05a1a1938221',
      role: 'delivery-partner',
      fullName: 'Tariq Rider',
      phone: '+92 312 9876543',
      vehicleType: 'Honda 125 Motorcycle',
      zone: 'Karachi South & Central',
      applicationStatus: 'Approved',
    },
    {
      username: 'SUPPLIER',
      email: 'supply@greenvalley.pk',
      passwordHash: 'pbkdf2$210000$2235c43403b8d846aed687e933c65229$299b1e0e80b5a0f49909c972560353382eb678db37cd181a4ee667e91d24798c',
      role: 'supplier',
      fullName: 'Ali Hassan (Green Valley Farms)',
      phone: '+92 300 1234567',
      supplierId: 1,
    },
    {
      username: 'CFO',
      email: 'cfo@veljimart.com',
      passwordHash: sha256Sync('cfo123'),
      role: 'cfo',
      fullName: 'Ayesha Khan',
      phone: '+92 300 1111111',
    },
    {
      username: 'ACCOUNTANT',
      email: 'accountant@veljimart.com',
      passwordHash: sha256Sync('accountant123'),
      role: 'accountant',
      fullName: 'Mohsin Ali',
      phone: '+92 300 2222222',
    },
    {
      username: 'AUDITOR',
      email: 'auditor@veljimart.com',
      passwordHash: sha256Sync('auditor123'),
      role: 'auditor',
      fullName: 'Zainab Tariq',
      phone: '+92 300 3333333',
    },
  ];

  /** Reactive signal for currently authenticated user */
  readonly currentUser = signal<AuthUser | null>(this.readInitialUser());
  readonly currentRole = computed(() => this.currentUser()?.role ?? null);

  private readInitialUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') return null;
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  /**
   * Authenticate a user by username or email address with a salted PBKDF2 password hash.
   */
  async login(identifier: string, password: string, requiredRole?: UserRole): Promise<AuthUser | null> {
    if (!identifier || !password || password.length > 128) return null;
    const target = identifier.trim().toLowerCase();

    const allUsers = [...this.DEFAULT_USERS, ...this.getRegisteredUsers()];
    const found = allUsers.find((u) => {
      return u.username.toLowerCase() === target || u.email.toLowerCase() === target;
    });

    if (!found) return null;
    if (found.isActive === false) return null;

    const expectedRole = normalizeUserRole(requiredRole);
    const actualRole = normalizeUserRole(found.role);
    if (expectedRole && actualRole !== expectedRole) {
      return null;
    }

    let passwordMatches = false;
    if (found.passwordHash?.startsWith('pbkdf2$')) {
      passwordMatches = await verifyPassword(password, found.passwordHash);
    } else if (found.passwordHash) {
      passwordMatches = found.passwordHash === sha256Sync(password);
    } else if (found.password) {
      passwordMatches = found.password === password;
    }
    if (!passwordMatches) return null;

    if (passwordMatches && (!found.passwordHash?.startsWith('pbkdf2$') || found.password)) {
      found.passwordHash = await hashPassword(password);
      delete found.password;
      this.saveRegisteredUsers(allUsers.filter((user) => !this.DEFAULT_USERS.some((seed) => seed.username === user.username)));
    }

    const user: AuthUser = {
      username: found.username,
      email: found.email,
      role: found.role,
      isActive: typeof found.isActive === 'boolean' ? found.isActive : true,
      fullName: found.fullName,
      phone: found.phone,
      vehicleType: found.vehicleType,
      zone: found.zone,
      homeAddress: found.homeAddress,
      city: found.city,
      vehicleRegistration: found.vehicleRegistration,
      profilePhoto: found.profilePhoto,
      supplierId: found.supplierId,
      applicationStatus: found.applicationStatus,
    };

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    }
    this.currentUser.set(user);
    return user;
  }

  /**
   * Register a new account.
   * Passwords are salted and hashed with PBKDF2 before local storage.
   */
  async register(
    username: string,
    email: string,
    password: string,
    role: UserRole = 'user',
    extra?: {
      fullName?: string;
      phone?: string;
      vehicleType?: string;
      zone?: string;
      cnic?: string;
      homeAddress?: string;
      city?: string;
      profilePhoto?: string;
      drivingLicence?: string;
      vehicleRegistration?: string;
    }
  ): Promise<boolean> {
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (
      !/^[a-zA-Z0-9._-]{3,30}$/.test(trimmedUsername) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
      trimmedEmail.length > 254 ||
      password.length < 6 ||
      password.length > 128 ||
      !['user', 'delivery-partner'].includes(role)
    ) {
      return false;
    }

    if (role === 'delivery-partner') {
      const cnicDigits = extra?.cnic?.replace(/\D/g, '') ?? '';
      if (
        !extra?.fullName?.trim() ||
        extra.fullName.trim().length > 100 ||
        !extra.phone?.trim() ||
        !/^\+?[0-9\s()-]{7,20}$/.test(extra.phone.trim()) ||
        cnicDigits.length !== 13 ||
        !extra.homeAddress?.trim() ||
        extra.homeAddress.trim().length > 240 ||
        !extra.city?.trim() ||
        extra.city.trim().length > 80 ||
        !extra.profilePhoto ||
        !/^data:image\/(jpeg|png|webp);base64,/.test(extra.profilePhoto) ||
        extra.profilePhoto.length > 700_000 ||
        !extra.drivingLicence?.trim() ||
        extra.drivingLicence.trim().length > 120 ||
        !extra.vehicleType?.trim() ||
        !extra.vehicleType ||
        !['Motorcycle (70cc / 125cc)', 'Bicycle / Electric Bike', 'Van / Delivery Car'].includes(extra.vehicleType) ||
        !extra.vehicleRegistration?.trim()
      ) {
        return false;
      }
    }

    const allUsers = [...this.DEFAULT_USERS, ...this.getRegisteredUsers()];
    const exists = allUsers.some(
      (u) =>
        u.username.toLowerCase() === trimmedUsername.toLowerCase() ||
        u.email.toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (exists) return false;

    const newUser: StoredUser = {
      username: trimmedUsername,
      email: trimmedEmail,
      passwordHash: await hashPassword(password),
      role: normalizeUserRole(role) ?? role,
      isActive: true,
      fullName: extra?.fullName?.trim(),
      phone: extra?.phone?.trim(),
      vehicleType: extra?.vehicleType?.trim(),
      zone: extra?.zone?.trim(),
      cnic: extra?.cnic?.trim(),
      homeAddress: extra?.homeAddress?.trim(),
      city: extra?.city?.trim(),
      profilePhoto: extra?.profilePhoto,
      drivingLicence: extra?.drivingLicence?.trim(),
      vehicleRegistration: extra?.vehicleRegistration?.trim(),
      applicationStatus: role === 'delivery-partner' ? 'Pending Approval' : undefined,
      createdAt: new Date().toISOString(),
    };

    const registered = this.getRegisteredUsers();
    registered.push(newUser);
    this.saveRegisteredUsers(registered);
    return true;
  }

  /**
   * Asynchronous mock API login stub for backend REST readiness.
   */
  async loginViaApi(identifier: string, password: string, requiredRole?: UserRole): Promise<AuthUser | null> {
    return this.login(identifier, password, requiredRole);
  }

  /**
   * Asynchronous mock API registration stub for backend REST readiness.
   */
  async registerViaApi(
    username: string,
    email: string,
    password: string,
    role: UserRole = 'user',
    extra?: {
      fullName?: string;
      phone?: string;
      vehicleType?: string;
      zone?: string;
      cnic?: string;
      homeAddress?: string;
      city?: string;
      profilePhoto?: string;
      drivingLicence?: string;
      vehicleRegistration?: string;
    }
  ): Promise<boolean> {
    return this.register(username, email, password, role, extra);
  }

  private saveRegisteredUsers(users: StoredUser[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }
  }

  getRegisteredUsers(): StoredUser[] {
    if (typeof localStorage === 'undefined') return [];
    const data = localStorage.getItem(this.USERS_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  updateDeliveryApplication(username: string, status: DeliveryApplicationStatus): boolean {
    if (!this.isAdmin()) return false;
    const users = this.getRegisteredUsers();
    const applicant = users.find(
      (user) => user.username.toLowerCase() === username.toLowerCase() && user.role === 'delivery-partner'
    );
    if (!applicant) return false;
    applicant.applicationStatus = status;
    this.saveRegisteredUsers(users);
    return true;
  }

  getDeliveryApplications(): DeliveryApplication[] {
    return this.getRegisteredUsers()
      .filter((user) => user.role === 'delivery-partner')
      .map(({ password, passwordHash, ...application }) => application);
  }

  getApprovedDeliveryPartners(): Pick<AuthUser, 'username' | 'email' | 'fullName'>[] {
    return [...this.DEFAULT_USERS, ...this.getRegisteredUsers()]
      .filter((user) => user.role === 'delivery-partner' && user.applicationStatus === 'Approved')
      .map(({ username, email, fullName }) => ({ username, email, fullName }));
  }

  getAllManagedUsers(): StoredUser[] {
    const role = normalizeUserRole(this.getCurrentUser()?.role);
    if (role !== 'super-admin' && role !== 'admin') return [];
    return [...this.DEFAULT_USERS, ...this.getRegisteredUsers()].map((user) => ({
      ...user,
      isActive: user.isActive !== false,
    }));
  }

  async createManagedUser(
    username: string,
    email: string,
    password: string,
    role: UserRole,
    fullName?: string
  ): Promise<boolean> {
    const currentRole = normalizeUserRole(this.getCurrentUser()?.role);
    if (currentRole !== 'super-admin' && currentRole !== 'admin') return false;
    if (currentRole === 'admin' && (role === 'super-admin' || role === 'admin')) return false;
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username.trim())) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 8 || password.length > 128) return false;

    const normalizedRole = normalizeUserRole(role);
    if (!normalizedRole) return false;
    const allUsers = [...this.DEFAULT_USERS, ...this.getRegisteredUsers()];
    if (allUsers.some((user) =>
      user.username.toLowerCase() === username.trim().toLowerCase() ||
      user.email.toLowerCase() === email.trim().toLowerCase()
    )) return false;

    const registered = this.getRegisteredUsers();
    registered.push({
      username: username.trim(),
      email: email.trim(),
      passwordHash: await hashPassword(password),
      role: normalizedRole,
      fullName: fullName?.trim() || undefined,
      isActive: true,
      createdAt: new Date().toISOString(),
    });
    this.saveRegisteredUsers(registered);
    return true;
  }

  setManagedUserRole(username: string, role: UserRole): boolean {
    const currentRole = normalizeUserRole(this.getCurrentUser()?.role);
    if (currentRole !== 'super-admin' && currentRole !== 'admin') return false;
    if (currentRole === 'admin' && (role === 'super-admin' || role === 'admin')) return false;
    const normalizedRole = normalizeUserRole(role);
    if (!normalizedRole) return false;
    const users = this.getRegisteredUsers();
    const user = users.find((item) => item.username.toLowerCase() === username.toLowerCase());
    if (!user) return false;
    user.role = normalizedRole;
    this.saveRegisteredUsers(users);
    return true;
  }

  setManagedUserActive(username: string, isActive: boolean): boolean {
    const currentRole = normalizeUserRole(this.getCurrentUser()?.role);
    if (currentRole !== 'super-admin' && currentRole !== 'admin') return false;
    const users = this.getRegisteredUsers();
    const user = users.find((item) => item.username.toLowerCase() === username.toLowerCase());
    if (!user) return false;
    user.isActive = isActive;
    this.saveRegisteredUsers(users);
    return true;
  }

  deleteManagedUser(username: string): boolean {
    const currentRole = normalizeUserRole(this.getCurrentUser()?.role);
    if (currentRole !== 'super-admin' && currentRole !== 'admin') return false;
    if (username.toLowerCase() === this.getCurrentUser()?.username.toLowerCase()) return false;

    const users = this.getRegisteredUsers();
    const index = users.findIndex((user) => user.username.toLowerCase() === username.toLowerCase());
    if (index < 0) return false;
    const target = users[index];
    if (currentRole === 'admin' && (target.role === 'super-admin' || target.role === 'admin')) return false;
    users.splice(index, 1);
    this.saveRegisteredUsers(users);
    return true;
  }

  getDeliveryPayoutRate(): number | null {
    if (typeof localStorage === 'undefined') return null;
    const storedRate = localStorage.getItem(this.DELIVERY_RATE_KEY);
    if (storedRate === null) return null;
    const rate = Number(storedRate);
    return Number.isFinite(rate) && rate >= 0 ? rate : null;
  }

  setDeliveryPayoutRate(rate: number): boolean {
    if (!this.isAdmin() || !Number.isFinite(rate) || rate < 0 || typeof localStorage === 'undefined') {
      return false;
    }
    localStorage.setItem(this.DELIVERY_RATE_KEY, String(rate));
    return true;
  }

  updateDeliveryProfile(profile: {
    fullName: string;
    phone: string;
    homeAddress: string;
    city: string;
    vehicleType: string;
    vehicleRegistration: string;
  }): boolean {
    const current = this.getCurrentUser();
    if (current?.role !== 'delivery-partner' || current.applicationStatus !== 'Approved') return false;
    if (Object.values(profile).some((value) => !value.trim())) return false;

    const users = this.getRegisteredUsers();
    const stored = users.find((user) => user.username.toLowerCase() === current.username.toLowerCase());
    if (stored) {
      Object.assign(stored, profile);
      this.saveRegisteredUsers(users);
    }

    const updatedUser = { ...current, ...profile };
    this.currentUser.set(updatedUser);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedUser));
    }
    return true;
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    this.currentUser.set(null);
  }

  getCurrentUser(): AuthUser | null {
    const user = this.currentUser() ?? this.readInitialUser();
    if (!user) return null;

    const stored = [...this.DEFAULT_USERS, ...this.getRegisteredUsers()].find(
      (account) => account.username.toLowerCase() === user.username.toLowerCase()
    );
    if (stored && stored.isActive === false) {
      this.logout();
      return null;
    }
    if (stored?.role && normalizeUserRole(stored.role) !== normalizeUserRole(user.role)) {
      this.logout();
      return null;
    }

    if (user.role !== 'delivery-partner') return user;
    const applicant = this.getDeliveryApplications().find(
      (application) => application.username.toLowerCase() === user.username.toLowerCase()
    );
    if (applicant) {
      const current = { ...user, applicationStatus: applicant.applicationStatus };
      this.currentUser.set(current);
      return current;
    }
    return user;
  }

  isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  isAdmin(): boolean {
    const role = normalizeUserRole(this.getCurrentUser()?.role);
    return role === 'admin' || role === 'super-admin';
  }

  isUser(): boolean {
    const role = normalizeUserRole(this.getCurrentUser()?.role);
    return role === 'user' || role === 'customer';
  }

  isDeliveryPartner(): boolean {
    return this.getCurrentUser()?.role === 'delivery-partner';
  }

  isSupplier(): boolean {
    return this.getCurrentUser()?.role === 'supplier';
  }

  getUsername(): string {
    return this.getCurrentUser()?.username || '';
  }

  getRole(): UserRole | null {
    return this.getCurrentUser()?.role || null;
  }

  hashPassword(password: string): string {
    return sha256Sync(password);
  }
}
