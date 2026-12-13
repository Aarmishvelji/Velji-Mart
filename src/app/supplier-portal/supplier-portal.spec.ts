import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService, type AuthUser } from '../services/auth.service';
import { type Supplier, SupplierService } from '../services/supplier.service';
import { SupplierPortalComponent } from './supplier-portal';

describe('SupplierPortalComponent', () => {
  const supplier: Supplier = {
    id: 1,
    supplierCode: 'SUP-001',
    name: 'First Supplier',
    contactPerson: 'Contact',
    phone: '123',
    email: 'supplier@example.com',
    address: 'Address',
    city: 'Karachi',
    province: 'Sindh',
    country: 'Pakistan',
    category: 'Produce',
    productsSupplied: [],
    paymentTerms: 'Net 30',
    openingBalance: 0,
    currentBalance: 0,
    status: 'Active',
    notes: '',
    createdAt: '',
    updatedAt: '',
  };
  let fixture: ComponentFixture<SupplierPortalComponent>;
  let component: SupplierPortalComponent;
  let updateSupplier: ReturnType<typeof vi.fn>;

  async function createComponent(user: AuthUser): Promise<void> {
    const supplierService = {
      getSuppliers: () => [supplier],
      getPurchaseOrders: () => [],
      getInvoices: () => [],
      getPayments: () => [],
      updateSupplier: vi.fn(),
    };
    updateSupplier = supplierService.updateSupplier;

    await TestBed.configureTestingModule({
      imports: [SupplierPortalComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { getCurrentUser: () => user } },
        { provide: SupplierService, useValue: supplierService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('does not assign an unmatched supplier account the first active supplier or allow profile updates', async () => {
    await createComponent({
      username: 'unmatched',
      email: 'unmatched@example.com',
      role: 'supplier',
    });

    expect(component.mySupplier()).toBeNull();
    expect(component.errorMessage()).toContain('not linked to a supplier profile');
    expect(fixture.nativeElement.textContent).not.toContain('First Supplier');

    component.saveProfileChanges();
    expect(updateSupplier).not.toHaveBeenCalled();
  });

  it('continues to load a supplier matched by account email', async () => {
    await createComponent({
      username: 'matched',
      email: supplier.email,
      role: 'supplier',
    });

    expect(component.mySupplier()?.id).toBe(supplier.id);
    expect(component.errorMessage()).toBe('');
  });
});
