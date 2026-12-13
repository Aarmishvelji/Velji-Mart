import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../services/auth.service';
import { BulkPriceManagementComponent } from './bulk-price-management';

describe('BulkPriceManagementComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [BulkPriceManagementComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const auth = TestBed.inject(AuthService);
    vi.spyOn(auth, 'getCurrentUser').mockReturnValue({
      username: 'aarmish',
      email: 'aarmish@admin.com',
      role: 'admin',
      fullName: 'Aarmish',
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('selects all products, previews +10%, and applies after confirmation', () => {
    const fixture = TestBed.createComponent(BulkPriceManagementComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const first = component.priceManager.products()[0];
    const originalPrice = first.price;

    component.selectAllProducts();
    expect(component.totalSelectedCount()).toBe(component.totalProductsCount());

    component.operation.set('increase-percent');
    component.adjustmentValue.set(10);
    component.reason.set('Festival season +10%');
    component.generateBulkPreview();

    const preview = component.preview();
    expect(preview).not.toBeNull();
    expect(preview!.totalSelected).toBe(component.totalProductsCount());
    expect(preview!.totalAffected).toBe(component.totalProductsCount());

    component.confirmationChecked.set(true);
    component.confirmAndApply();

    expect(component.preview()).toBeNull();
    expect(component.statusMessage()).toContain('Updated selling prices');
    const updated = component.priceManager.products().find((p) => p.id === first.id)!;
    expect(updated.price).toBe(Math.round(originalPrice * 1.1 * 100) / 100);
  }, 15000);
});
