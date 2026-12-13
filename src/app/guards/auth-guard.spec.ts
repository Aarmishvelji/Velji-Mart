import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { AuthGuard } from './auth-guard';

describe('AuthGuard', () => {
  beforeEach(() => {
    localStorage.removeItem('authUser');
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('should be created', () => {
    expect(TestBed.inject(AuthGuard)).toBeTruthy();
  });

  it('blocks pending delivery applicants from the delivery dashboard', () => {
    localStorage.setItem('authUser', JSON.stringify({
      username: 'pending-rider',
      email: 'pending@example.com',
      role: 'delivery-partner',
      applicationStatus: 'Pending Approval',
    }));

    const guard = TestBed.inject(AuthGuard);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const route = Object.assign(new ActivatedRouteSnapshot(), {
      data: { role: 'delivery-partner' },
    });

    expect(guard.canActivate(route)).toBe(false);
  });

  it('allows delivery applicants to view their application status', () => {
    localStorage.setItem('authUser', JSON.stringify({
      username: 'pending-rider',
      email: 'pending@example.com',
      role: 'delivery-partner',
      applicationStatus: 'Pending Approval',
    }));

    const guard = TestBed.inject(AuthGuard);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const route = Object.assign(new ActivatedRouteSnapshot(), {
      data: { role: 'delivery-partner', allowUnapproved: true },
    });

    expect(guard.canActivate(route)).toBe(true);
  });

  it('blocks customer access to the internal business dashboard', () => {
    localStorage.setItem('authUser', JSON.stringify({
      username: 'customer',
      email: 'customer@example.com',
      role: 'user',
    }));

    const guard = TestBed.inject(AuthGuard);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const route = Object.assign(new ActivatedRouteSnapshot(), {
      data: {
        businessOnly: true,
        permission: { module: 'Dashboard', action: 'read' },
      },
    });

    expect(guard.canActivate(route)).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/user']);
  });

  it('prevents a regular admin role from opening Super Admin access control', () => {
    localStorage.setItem('authUser', JSON.stringify({
      username: 'admin',
      email: 'admin@example.com',
      role: 'admin',
    }));

    const guard = TestBed.inject(AuthGuard);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const route = Object.assign(new ActivatedRouteSnapshot(), {
      data: {
        role: 'super-admin',
        permission: { module: 'Roles', action: 'read' },
      },
    });

    expect(guard.canActivate(route)).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/admin']);
  });
});
