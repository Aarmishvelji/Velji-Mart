import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import {
  PurchaseOrder,
  Supplier,
  SupplierInvoice,
  SupplierPayment,
  SupplierService,
} from '../services/supplier.service';

@Component({
  selector: 'app-supplier-portal',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './supplier-portal.html',
  styleUrl: './supplier-portal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupplierPortalComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly supplierService = inject(SupplierService);
  private readonly router = inject(Router);

  readonly currentTab = signal<'orders' | 'invoices' | 'profile'>('orders');
  readonly mySupplier = signal<Supplier | null>(null);
  readonly successMessage = signal<string>('');
  readonly errorMessage = signal<string>('');

  // Editable Profile fields
  contactPerson = '';
  phone = '';
  email = '';
  address = '';

  readonly myOrders = computed<PurchaseOrder[]>(() => {
    const sup = this.mySupplier();
    if (!sup) return [];
    return this.supplierService.getPurchaseOrders({ supplierId: sup.id });
  });

  readonly myInvoices = computed<SupplierInvoice[]>(() => {
    const sup = this.mySupplier();
    if (!sup) return [];
    return this.supplierService.getInvoices(sup.id);
  });

  readonly myPayments = computed<SupplierPayment[]>(() => {
    const sup = this.mySupplier();
    if (!sup) return [];
    return this.supplierService.getPayments(sup.id);
  });

  readonly totalEarned = computed<number>(() => {
    return this.myPayments().reduce((sum, p) => sum + p.amount, 0);
  });

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (!user) {
      this.router.navigate(['/supplier-login']);
      return;
    }

    // Match supplier by email or supplierId
    const allSuppliers = this.supplierService.getSuppliers(true);
    let matched: Supplier | null = allSuppliers.find(
      (s) =>
        s.email.toLowerCase() === user.email.toLowerCase() ||
        (user.supplierId && s.id === user.supplierId) ||
        (s.portalUserEmail && s.portalUserEmail.toLowerCase() === user.email.toLowerCase())
    ) ?? null;

    // Fallback for admin previewing portal or demo
    if (!matched && user.role === 'admin') {
      matched = allSuppliers[0] ?? null;
    }

    if (matched) {
      this.mySupplier.set(matched);
      this.contactPerson = matched.contactPerson;
      this.phone = matched.phone;
      this.email = matched.email;
      this.address = matched.address;
    } else {
      this.errorMessage.set('This account is not linked to a supplier profile. Contact Velji Mart support.');
    }
  }

  setTab(tab: 'orders' | 'invoices' | 'profile'): void {
    this.currentTab.set(tab);
    this.clearMessages();
  }

  confirmOrderDispatch(order: PurchaseOrder): void {
    this.clearMessages();
    const updated = this.supplierService.updatePurchaseOrderStatus(order.id, 'Ordered');
    if (updated) {
      this.successMessage.set(`Order ${order.poNumber} acknowledged & confirmed for dispatch to Velji Mart central hub.`);
    }
  }

  saveProfileChanges(): void {
    this.clearMessages();
    const sup = this.mySupplier();
    if (!sup) return;

    if (!this.contactPerson.trim() || !this.phone.trim() || !this.email.trim()) {
      this.errorMessage.set('Contact person, phone, and email are required.');
      return;
    }

    const updated = this.supplierService.updateSupplier(sup.id, {
      contactPerson: this.contactPerson.trim(),
      phone: this.phone.trim(),
      email: this.email.trim(),
      address: this.address.trim(),
    });

    if (updated) {
      this.mySupplier.set(updated);
      this.successMessage.set('Company contact credentials updated successfully.');
    }
  }

  logout(): void {
    if (confirm('Sign out from Velji Mart Supplier Portal?')) {
      this.auth.logout();
      this.router.navigate(['/supplier-login']);
    }
  }

  clearMessages(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  formatPrice(val: number): string {
    return `Rs. ${(val || 0).toLocaleString('en-PK')}`;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Received':
      case 'Paid':
        return 'badge-success';
      case 'Ordered':
      case 'Approved':
      case 'Partially Received':
        return 'badge-warning';
      case 'Draft':
      case 'Unpaid':
        return 'badge-secondary';
      default:
        return 'badge-info';
    }
  }
}
