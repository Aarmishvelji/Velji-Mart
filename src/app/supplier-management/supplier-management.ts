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
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ProductService, StoreProduct } from '../services/product.service';
import { SettingsService } from '../services/settings.service';
import {
  PurchaseOrder,
  PurchaseOrderStatus,
  Supplier,
  SupplierDashboardStats,
  SupplierInvoice,
  SupplierPayment,
  SupplierPaymentMethod,
  SupplierService,
  SupplierStatus,
} from '../services/supplier.service';

export type SupplierHubTab =
  | 'dashboard'
  | 'suppliers'
  | 'form'
  | 'orders'
  | 'receiving'
  | 'payments'
  | 'reports';

@Component({
  selector: 'app-supplier-management',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './supplier-management.html',
  styleUrl: './supplier-management.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupplierManagementComponent implements OnInit {
  readonly supplierService = inject(SupplierService);
  readonly productService = inject(ProductService);
  readonly settings = inject(SettingsService);
  readonly auth = inject(AuthService);

  readonly activeTab = signal<SupplierHubTab>('dashboard');

  // Supplier List Filters & Search
  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<string>('All');
  readonly selectedStatus = signal<string>('All');
  readonly selectedCity = signal<string>('All');
  readonly sortField = signal<string>('id');
  readonly sortAsc = signal<boolean>(true);
  readonly currentPage = signal<number>(1);
  readonly pageSize = 6;

  // Selected state for details modals
  readonly selectedSupplier = signal<Supplier | null>(null);
  readonly selectedOrder = signal<PurchaseOrder | null>(null);
  readonly showDetailsModal = signal<boolean>(false);
  readonly showOrderDetailsModal = signal<boolean>(false);
  readonly showReceiveModal = signal<boolean>(false);
  readonly showPaymentModal = signal<boolean>(false);
  readonly showPoCreateModal = signal<boolean>(false);

  // Notifications
  readonly successMessage = signal<string>('');
  readonly errorMessage = signal<string>('');

  // Supplier Form State
  isEditing = signal<boolean>(false);
  editingId: number | null = null;
  supplierFormData = {
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    city: 'Karachi',
    province: 'Sindh',
    country: 'Pakistan',
    taxNumber: '',
    category: 'Fresh Fruits & Vegetables',
    paymentTerms: 'Net 15 Days',
    bankName: '',
    accountTitle: '',
    accountNumber: '',
    iban: '',
    openingBalance: 0,
    status: 'Active' as SupplierStatus,
    notes: '',
    selectedProductIds: [] as number[],
  };

  // PO Form State
  poFormData = {
    supplierId: 0,
    orderDate: new Date().toISOString().slice(0, 10),
    expectedDeliveryDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    discount: 0,
    tax: 0,
    deliveryCost: 0,
    notes: '',
    items: [] as Array<{
      productId: number;
      productName: string;
      sku: string;
      category: string;
      unit: string;
      quantity: number;
      unitPurchasePrice: number;
      subtotal: number;
    }>,
  };

  // Stock Receiving Form State
  receivingFormData = {
    purchaseOrderId: 0,
    receiptDate: new Date().toISOString().slice(0, 10),
    receivedBy: 'Store Incharge',
    notes: '',
    items: [] as Array<{
      productId: number;
      productName: string;
      orderedQuantity: number;
      receivedQuantity: number;
      damagedQuantity: number;
      rejectedQuantity: number;
      notes: string;
    }>,
  };

  // Payment Form State
  paymentFormData = {
    supplierId: 0,
    invoiceId: undefined as number | undefined,
    amount: 0,
    paymentMethod: 'Bank Transfer' as SupplierPaymentMethod,
    transactionReference: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    notes: '',
  };

  // Categories
  readonly categories = [
    'Fresh Fruits & Vegetables',
    'Spices & Natural Masalay',
    'Grains, Atta & Pulses',
    'Organic Dairy & Desi Ghee',
    'Dry Fruits, Seeds & Nuts',
    'Natural Food Essentials',
    'Packaging & Store Logistics',
  ];

  // Cities
  readonly cities = ['All', 'Karachi', 'Lahore', 'Faisalabad', 'Sukkur', 'Gilgit', 'Umerkot', 'Mandi Bahauddin', 'Quetta'];

  // Computed Derived States
  readonly stats = computed<SupplierDashboardStats>(() => this.supplierService.getDashboardStats());

  readonly allProducts = computed<StoreProduct[]>(() => this.productService.allProducts());

  readonly filteredSuppliers = computed<Supplier[]>(() => {
    let list = this.supplierService.getSuppliers();
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    const status = this.selectedStatus();
    const city = this.selectedCity();

    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.supplierCode.toLowerCase().includes(q) ||
          s.contactPerson.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.phone.includes(q)
      );
    }

    if (cat !== 'All') {
      list = list.filter((s) => s.category === cat);
    }

    if (status !== 'All') {
      list = list.filter((s) => s.status === status);
    }

    if (city !== 'All') {
      list = list.filter((s) => s.city.toLowerCase() === city.toLowerCase());
    }

    // Sort
    const field = this.sortField();
    const asc = this.sortAsc();
    list = [...list].sort((a, b) => {
      let valA: any = (a as any)[field];
      let valB: any = (b as any)[field];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return asc ? -1 : 1;
      if (valA > valB) return asc ? 1 : -1;
      return 0;
    });

    return list;
  });

  readonly paginatedSuppliers = computed<Supplier[]>(() => {
    const list = this.filteredSuppliers();
    const start = (this.currentPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  readonly totalPages = computed<number>(() => {
    return Math.ceil(this.filteredSuppliers().length / this.pageSize) || 1;
  });

  readonly purchaseOrders = computed<PurchaseOrder[]>(() => {
    return this.supplierService.getPurchaseOrders();
  });

  readonly invoices = computed<SupplierInvoice[]>(() => {
    return this.supplierService.getInvoices();
  });

  readonly payments = computed<SupplierPayment[]>(() => {
    return this.supplierService.getPayments();
  });

  readonly lowStockProducts = computed<StoreProduct[]>(() => {
    return this.supplierService.getLowStockProductsForSupplierReorder();
  });

  ngOnInit(): void {
    this.supplierService.refreshData();
  }

  setTab(tab: SupplierHubTab): void {
    this.activeTab.set(tab);
    this.clearMessages();
  }

  // ==========================================
  // SORT & FILTER
  // ==========================================

  setSort(field: string): void {
    if (this.sortField() === field) {
      this.sortAsc.set(!this.sortAsc());
    } else {
      this.sortField.set(field);
      this.sortAsc.set(true);
    }
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  // ==========================================
  // SUPPLIER ACTIONS
  // ==========================================

  openCreateSupplierForm(): void {
    this.isEditing.set(false);
    this.editingId = null;
    this.supplierFormData = {
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      city: 'Karachi',
      province: 'Sindh',
      country: 'Pakistan',
      taxNumber: '',
      category: 'Fresh Fruits & Vegetables',
      paymentTerms: 'Net 15 Days',
      bankName: '',
      accountTitle: '',
      accountNumber: '',
      iban: '',
      openingBalance: 0,
      status: 'Active',
      notes: '',
      selectedProductIds: [],
    };
    this.activeTab.set('form');
  }

  openEditSupplierForm(supplier: Supplier): void {
    this.isEditing.set(true);
    this.editingId = supplier.id;
    this.supplierFormData = {
      name: supplier.name,
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      city: supplier.city,
      province: supplier.province,
      country: supplier.country,
      taxNumber: supplier.taxNumber || '',
      category: supplier.category,
      paymentTerms: supplier.paymentTerms,
      bankName: supplier.bankDetails?.bankName || '',
      accountTitle: supplier.bankDetails?.accountTitle || '',
      accountNumber: supplier.bankDetails?.accountNumber || '',
      iban: supplier.bankDetails?.iban || '',
      openingBalance: supplier.openingBalance,
      status: supplier.status,
      notes: supplier.notes,
      selectedProductIds: [...supplier.productsSupplied],
    };
    this.activeTab.set('form');
  }

  saveSupplierForm(): void {
    this.clearMessages();

    if (!this.supplierFormData.name.trim()) {
      this.errorMessage.set('Supplier company name is required.');
      return;
    }
    if (!this.supplierFormData.contactPerson.trim()) {
      this.errorMessage.set('Contact person name is required.');
      return;
    }
    if (!this.supplierFormData.phone.trim()) {
      this.errorMessage.set('Contact phone number is required.');
      return;
    }
    if (!this.supplierFormData.email.trim() || !this.supplierFormData.email.includes('@')) {
      this.errorMessage.set('Valid email address is required.');
      return;
    }

    const payload = {
      name: this.supplierFormData.name.trim(),
      contactPerson: this.supplierFormData.contactPerson.trim(),
      phone: this.supplierFormData.phone.trim(),
      email: this.supplierFormData.email.trim(),
      address: this.supplierFormData.address.trim(),
      city: this.supplierFormData.city.trim(),
      province: this.supplierFormData.province.trim(),
      country: this.supplierFormData.country.trim(),
      taxNumber: this.supplierFormData.taxNumber.trim() || undefined,
      category: this.supplierFormData.category,
      paymentTerms: this.supplierFormData.paymentTerms,
      bankDetails: this.supplierFormData.bankName
        ? {
            bankName: this.supplierFormData.bankName.trim(),
            accountTitle: this.supplierFormData.accountTitle.trim(),
            accountNumber: this.supplierFormData.accountNumber.trim(),
            iban: this.supplierFormData.iban.trim() || undefined,
          }
        : undefined,
      openingBalance: Number(this.supplierFormData.openingBalance) || 0,
      status: this.supplierFormData.status,
      notes: this.supplierFormData.notes.trim(),
      productsSupplied: this.supplierFormData.selectedProductIds,
    };

    if (this.isEditing() && this.editingId) {
      this.supplierService.updateSupplier(this.editingId, payload);
      this.successMessage.set(`Supplier ${payload.name} updated successfully.`);
    } else {
      const created = this.supplierService.createSupplier(payload);
      this.successMessage.set(`Supplier ${created.name} (${created.supplierCode}) created successfully.`);
    }

    this.activeTab.set('suppliers');
  }

  toggleSupplierStatus(supplier: Supplier): void {
    this.clearMessages();
    const updated = this.supplierService.toggleSupplierStatus(supplier.id);
    if (updated) {
      this.successMessage.set(`Supplier ${updated.name} status is now ${updated.status}.`);
    }
  }

  deleteSupplier(supplier: Supplier): void {
    this.clearMessages();
    if (confirm(`Are you sure you want to remove supplier "${supplier.name}"? If purchase records exist, it will be safely archived.`)) {
      const res = this.supplierService.deleteSupplier(supplier.id);
      if (res.success) {
        this.successMessage.set(res.message);
      } else {
        this.errorMessage.set(res.message);
      }
    }
  }

  viewSupplierDetails(supplier: Supplier): void {
    this.selectedSupplier.set(supplier);
    this.showDetailsModal.set(true);
  }

  closeDetailsModal(): void {
    this.showDetailsModal.set(false);
    this.selectedSupplier.set(null);
  }

  toggleProductLink(productId: number): void {
    const ids = this.supplierFormData.selectedProductIds;
    const idx = ids.indexOf(productId);
    if (idx > -1) {
      ids.splice(idx, 1);
    } else {
      ids.push(productId);
    }
  }

  // ==========================================
  // PURCHASE ORDER ACTIONS
  // ==========================================

  openCreatePoModal(supplierId?: number): void {
    const targetSupplier = supplierId || (this.supplierService.getSuppliers()[0]?.id ?? 1);
    this.poFormData = {
      supplierId: targetSupplier,
      orderDate: new Date().toISOString().slice(0, 10),
      expectedDeliveryDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      discount: 0,
      tax: 0,
      deliveryCost: 0,
      notes: '',
      items: [],
    };
    this.showPoCreateModal.set(true);
  }

  closePoModal(): void {
    this.showPoCreateModal.set(false);
  }

  addPoItem(productIdStr: string): void {
    const productId = Number(productIdStr);
    if (!productId) return;
    const prod = this.productService.getProductById(productId);
    if (!prod) return;

    // Check if already in PO
    if (this.poFormData.items.some((i) => i.productId === productId)) return;

    // Default purchase price: ~70% of retail price
    const estPurchasePrice = Math.round(prod.price * 0.75);

    this.poFormData.items.push({
      productId: prod.id,
      productName: prod.name,
      sku: `PROD-${prod.id}`,
      category: prod.category,
      unit: prod.unit,
      quantity: 20,
      unitPurchasePrice: estPurchasePrice,
      subtotal: 20 * estPurchasePrice,
    });
  }

  removePoItem(index: number): void {
    this.poFormData.items.splice(index, 1);
  }

  recalculatePoItemSubtotal(item: any): void {
    item.quantity = Math.max(1, Number(item.quantity) || 1);
    item.unitPurchasePrice = Math.max(0, Number(item.unitPurchasePrice) || 0);
    item.subtotal = item.quantity * item.unitPurchasePrice;
  }

  getPoSubtotal(): number {
    return this.poFormData.items.reduce((acc, curr) => acc + curr.subtotal, 0);
  }

  getPoTotal(): number {
    const sub = this.getPoSubtotal();
    const disc = Number(this.poFormData.discount) || 0;
    const tax = Number(this.poFormData.tax) || 0;
    const ship = Number(this.poFormData.deliveryCost) || 0;
    return Math.max(0, sub - disc + tax + ship);
  }

  submitPurchaseOrder(): void {
    this.clearMessages();
    if (!this.poFormData.supplierId) {
      this.errorMessage.set('Please select a supplier.');
      return;
    }
    if (this.poFormData.items.length === 0) {
      this.errorMessage.set('Please add at least one product item to the purchase order.');
      return;
    }

    const created = this.supplierService.createPurchaseOrder({
      supplierId: this.poFormData.supplierId,
      orderDate: this.poFormData.orderDate,
      expectedDeliveryDate: this.poFormData.expectedDeliveryDate,
      items: this.poFormData.items,
      discount: this.poFormData.discount,
      tax: this.poFormData.tax,
      deliveryCost: this.poFormData.deliveryCost,
      notes: this.poFormData.notes,
      createdBy: this.auth.getUsername() || 'Admin',
      status: 'Approved',
    });

    this.closePoModal();
    this.successMessage.set(`Purchase Order ${created.poNumber} created and approved successfully!`);
    this.activeTab.set('orders');
  }

  updateOrderStatus(order: PurchaseOrder, status: PurchaseOrderStatus): void {
    this.clearMessages();
    const updated = this.supplierService.updatePurchaseOrderStatus(order.id, status, this.auth.getUsername());
    if (updated) {
      this.successMessage.set(`Purchase order ${updated.poNumber} status updated to ${status}.`);
    }
  }

  viewOrderDetails(order: PurchaseOrder): void {
    this.selectedOrder.set(order);
    this.showOrderDetailsModal.set(true);
  }

  closeOrderDetailsModal(): void {
    this.showOrderDetailsModal.set(false);
    this.selectedOrder.set(null);
  }

  // ==========================================
  // STOCK RECEIVING ACTIONS
  // ==========================================

  openStockReceiving(order: PurchaseOrder): void {
    this.selectedOrder.set(order);
    this.receivingFormData = {
      purchaseOrderId: order.id,
      receiptDate: new Date().toISOString().slice(0, 10),
      receivedBy: this.auth.getUsername() || 'Store Incharge',
      notes: '',
      items: order.items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        orderedQuantity: i.quantity,
        receivedQuantity: Math.max(0, i.quantity - i.receivedQuantity),
        damagedQuantity: 0,
        rejectedQuantity: 0,
        notes: '',
      })),
    };
    this.showReceiveModal.set(true);
  }

  closeReceiveModal(): void {
    this.showReceiveModal.set(false);
  }

  submitStockReceiving(): void {
    this.clearMessages();
    const res = this.supplierService.receiveStock(this.receivingFormData);
    if (res.success) {
      this.successMessage.set(res.message);
      this.closeReceiveModal();
      this.activeTab.set('orders');
    } else {
      this.errorMessage.set(res.message);
    }
  }

  // ==========================================
  // SUPPLIER PAYMENT ACTIONS
  // ==========================================

  openPaymentModal(supplierId?: number, invoice?: SupplierInvoice): void {
    const sid = supplierId || (this.supplierService.getSuppliers()[0]?.id ?? 1);
    this.paymentFormData = {
      supplierId: sid,
      invoiceId: invoice?.id,
      amount: invoice ? invoice.outstandingAmount : 0,
      paymentMethod: 'Bank Transfer',
      transactionReference: '',
      paymentDate: new Date().toISOString().slice(0, 10),
      notes: invoice ? `Payment against invoice ${invoice.invoiceNumber}` : '',
    };
    this.showPaymentModal.set(true);
  }

  closePaymentModal(): void {
    this.showPaymentModal.set(false);
  }

  submitPayment(): void {
    this.clearMessages();
    if (this.paymentFormData.amount <= 0) {
      this.errorMessage.set('Payment amount must be greater than 0.');
      return;
    }
    const res = this.supplierService.recordPayment({
      ...this.paymentFormData,
      recordedBy: this.auth.getUsername() || 'Accounts Manager',
    });
    if (res.success) {
      this.successMessage.set(res.message);
      this.closePaymentModal();
    } else {
      this.errorMessage.set(res.message);
    }
  }

  // ==========================================
  // EXPORTS & HELPERS
  // ==========================================

  downloadCsv(type: 'suppliers' | 'orders' | 'payments'): void {
    let csv = '';
    let filename = '';
    if (type === 'suppliers') {
      csv = this.supplierService.exportSuppliersToCsv();
      filename = `veljimart-suppliers-${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'orders') {
      csv = this.supplierService.exportPurchaseOrdersToCsv();
      filename = `veljimart-purchase-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    } else {
      csv = this.supplierService.exportPaymentsToCsv();
      filename = `veljimart-supplier-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    this.successMessage.set(`Exported ${filename} successfully.`);
  }

  printOrder(_order: PurchaseOrder): void {
    window.print();
  }

  clearMessages(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  formatPrice(val: number): string {
    return `Rs. ${(val || 0).toLocaleString('en-PK')}`;
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Active':
      case 'Received':
      case 'Paid':
        return 'badge-success';
      case 'Pending Approval':
      case 'Ordered':
      case 'Partially Received':
      case 'Partially Paid':
        return 'badge-warning';
      case 'Draft':
      case 'Inactive':
      case 'Unpaid':
        return 'badge-secondary';
      case 'Cancelled':
      case 'Overdue':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  }
}
