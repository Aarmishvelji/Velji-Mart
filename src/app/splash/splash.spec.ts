import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../services/auth.service';
import { SplashScreen } from './splash';

describe('SplashScreen', () => {
  let fixture: ComponentFixture<SplashScreen>;
  let router: Router;
  let getCurrentUser: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getCurrentUser = vi.fn().mockReturnValue(null);
    await TestBed.configureTestingModule({
      imports: [SplashScreen],
      providers: [provideRouter([]), { provide: AuthService, useValue: { getCurrentUser } }],
    }).compileComponents();

    vi.useFakeTimers();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(SplashScreen);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('shows the brand while checking the saved session', () => {
    expect(fixture.nativeElement.textContent).toContain('VELJI MART');
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
  });

  it('sends an unauthenticated visitor to login', async () => {
    await vi.advanceTimersByTimeAsync(350);

    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('sends an authenticated finance role to its role-specific dashboard', async () => {
    getCurrentUser.mockReturnValue({ role: 'accountant' });
    fixture.destroy();
    fixture = TestBed.createComponent(SplashScreen);
    fixture.detectChanges();

    await vi.advanceTimersByTimeAsync(350);

    expect(router.navigateByUrl).toHaveBeenCalledWith('/finance/accountant');
  });

  it('keeps unapproved delivery applicants on their application status page', async () => {
    getCurrentUser.mockReturnValue({
      role: 'delivery-partner',
      applicationStatus: 'Pending Approval',
    });
    fixture.destroy();
    fixture = TestBed.createComponent(SplashScreen);
    fixture.detectChanges();

    await vi.advanceTimersByTimeAsync(350);

    expect(router.navigateByUrl).toHaveBeenCalledWith('/delivery-status');
  });
});
