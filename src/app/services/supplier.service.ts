import { Injectable, inject, signal } from '@angular/core';
import { ProductService, StoreProduct } from './product.service';

export type SupplierStatus = 'Active' | 'Inactive';

export type PurchaseOrderStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Ordered'
  | 'Partially Received'
  | 'Received'
  | 'Cancelled';

export type SupplierPaymentStatus = 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue';

export type SupplierPaymentMethod = 'Bank Transfer' | 'Cheque' | 'Cash' | 'Online Raast / IBFT';

export interface BankDetails {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban?: string;
}

export interface Supplier {
  id: number;
  supplierCode: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  province: string;
  country: string;
  taxNumber?: string;
  category: string;
  productsSupplied: number[]; // Product IDs
  paymentTerms: string;
  bankDetails?: BankDetails;
  openingBalance: number;
  currentBalance: number;
  status: SupplierStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  isDeleted?: boolean;
  portalUserEmail?: string;
}

export interface PurchaseOrderItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  category: string;
  unit: string;
  quantity: number;
  unitPurchasePrice: number;
  subtotal: number;
  receivedQuantity: number;
  damagedQuantity: number;
  rejectedQuantity: number;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: PurchaseOrderStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  deliveryCost: number;
  total: number;
  notes: string;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockReceivingItem {
  productId: number;
  productName: string;
  orderedQuantity: number;
  receivedQuantity: number;
  damagedQuantity: number;
  rejectedQuantity: number;
  notes?: string;
}

export interface StockReceivingRecord {
  id: number;
  receiptNumber: string;
  purchaseOrderId: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  receiptDate: string;
  receivedBy: string;
  items: StockReceivingItem[];
  notes: string;
  createdAt: string;
}

export interface SupplierInvoice {
  id: number;
  invoiceNumber: string;
  supplierId: number;
  supplierName: string;
  purchaseOrderId?: number;
  poNumber?: string;
  invoiceDate: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: SupplierPaymentStatus;
  notes: string;
  createdAt: string;
}

export interface SupplierPayment {
  id: number;
  paymentReference: string;
  supplierId: number;
  supplierName: string;
  invoiceId?: number;
  invoiceNumber?: string;
  paymentDate: string;
  amount: number;
  paymentMethod: SupplierPaymentMethod;
  transactionReference: string;
  notes: string;
  recordedBy: string;
  createdAt: string;
}

export interface SupplierActivity {
  id: number;
  supplierId: number;
  supplierName: string;
  activityType: 'Created' | 'Updated' | 'Status Changed' | 'PO Issued' | 'Stock Received' | 'Payment Recorded';
  description: string;
  timestamp: string;
  performedBy: string;
}

export interface SupplierDashboardStats {
  totalSuppliers: number;
  activeSuppliers: number;
  inactiveSuppliers: number;
  totalProductsSupplied: number;
  totalPurchaseOrders: number;
  pendingPurchaseOrders: number;
  completedPurchaseOrders: number;
  totalPurchaseAmount: number;
  outstandingSupplierPayments: number;
  recentActivities: SupplierActivity[];
}

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private readonly productService = inject(ProductService);

  private readonly SUPPLIERS_KEY = 'velji_suppliers_v2';
  private readonly ORDERS_KEY = 'velji_purchase_orders_v2';
  private readonly RECEIPTS_KEY = 'velji_stock_receipts_v2';
  private readonly INVOICES_KEY = 'velji_supplier_invoices_v2';
  private readonly PAYMENTS_KEY = 'velji_supplier_payments_v2';
  private readonly ACTIVITIES_KEY = 'velji_supplier_activities_v2';

  readonly suppliersList = signal<Supplier[]>([]);
  readonly purchaseOrdersList = signal<PurchaseOrder[]>([]);

  constructor() {
    this.refreshData();
  }

  refreshData(): void {
    this.suppliersList.set(this.getSuppliers());
    this.purchaseOrdersList.set(this.getPurchaseOrders());
  }

  // ==========================================
  // 1. SUPPLIERS CRUD & QUERIES
  // ==========================================

  getSuppliers(includeDeleted = false): Supplier[] {
    if (typeof localStorage === 'undefined') return this.getSeedSuppliers();
    const stored = localStorage.getItem(this.SUPPLIERS_KEY);
    if (!stored) {
      const seeded = this.getSeedSuppliers();
      localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const list = JSON.parse(stored) as Supplier[];
      return includeDeleted ? list : list.filter((s) => !s.isDeleted);
    } catch {
      return this.getSeedSuppliers();
    }
  }

  getSupplierById(id: number): Supplier | null {
    const all = this.getSuppliers(true);
    return all.find((s) => s.id === id) ?? null;
  }

  getSupplierByCode(code: string): Supplier | null {
    const all = this.getSuppliers(true);
    return all.find((s) => s.supplierCode.toLowerCase() === code.trim().toLowerCase()) ?? null;
  }

  createSupplier(data: Omit<Supplier, 'id' | 'supplierCode' | 'createdAt' | 'updatedAt' | 'currentBalance'>): Supplier {
    const list = this.getSuppliers(true);
    const nextId = list.length > 0 ? Math.max(...list.map((s) => s.id)) + 1 : 1;
    const code = `SUP-${String(nextId).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const newSupplier: Supplier = {
      ...data,
      id: nextId,
      supplierCode: code,
      openingBalance: Number(data.openingBalance) || 0,
      currentBalance: Number(data.openingBalance) || 0,
      status: data.status || 'Active',
      productsSupplied: data.productsSupplied || [],
      createdAt: now,
      updatedAt: now,
      isDeleted: false,
    };

    list.unshift(newSupplier);
    this.saveSuppliersToStorage(list);
    this.logActivity(newSupplier.id, newSupplier.name, 'Created', `Supplier ${newSupplier.name} (${code}) added to directory`);
    this.refreshData();
    return newSupplier;
  }

  updateSupplier(id: number, patch: Partial<Supplier>): Supplier | null {
    const list = this.getSuppliers(true);
    const index = list.findIndex((s) => s.id === id);
    if (index === -1) return null;

    const existing = list[index];
    const updated: Supplier = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    list[index] = updated;
    this.saveSuppliersToStorage(list);
    this.logActivity(updated.id, updated.name, 'Updated', `Updated supplier details for ${updated.name}`);
    this.refreshData();
    return updated;
  }

  toggleSupplierStatus(id: number): Supplier | null {
    const supplier = this.getSupplierById(id);
    if (!supplier) return null;
    const newStatus: SupplierStatus = supplier.status === 'Active' ? 'Inactive' : 'Active';
    const updated = this.updateSupplier(id, { status: newStatus });
    if (updated) {
      this.logActivity(id, updated.name, 'Status Changed', `Status changed to ${newStatus}`);
    }
    return updated;
  }

  deleteSupplier(id: number): { success: boolean; message: string } {
    const supplier = this.getSupplierById(id);
    if (!supplier) return { success: false, message: 'Supplier not found.' };

    const orders = this.getPurchaseOrders().filter((o) => o.supplierId === id);
    const payments = this.getPayments(id);

    // If purchase or payment history exists, do a safe soft-delete to retain accounting records
    if (orders.length > 0 || payments.length > 0) {
      this.updateSupplier(id, { isDeleted: true, status: 'Inactive' });
      this.logActivity(id, supplier.name, 'Status Changed', `Supplier archived (soft deleted) to protect purchase audit history.`);
      return {
        success: true,
        message: `Supplier archived successfully. Associated records (${orders.length} orders) preserved for accounting compliance.`,
      };
    }

    // Otherwise, clean removal
    const list = this.getSuppliers(true).filter((s) => s.id !== id);
    this.saveSuppliersToStorage(list);
    this.logActivity(id, supplier.name, 'Status Changed', `Supplier permanently deleted.`);
    this.refreshData();
    return { success: true, message: 'Supplier deleted successfully.' };
  }

  linkProductsToSupplier(supplierId: number, productIds: number[]): boolean {
    const supplier = this.getSupplierById(supplierId);
    if (!supplier) return false;
    const merged = Array.from(new Set([...supplier.productsSupplied, ...productIds]));
    this.updateSupplier(supplierId, { productsSupplied: merged });
    this.logActivity(supplierId, supplier.name, 'Updated', `Linked ${productIds.length} catalog products.`);
    return true;
  }

  getProductsForSupplier(supplierId: number): StoreProduct[] {
    const supplier = this.getSupplierById(supplierId);
    if (!supplier) return [];
    const all = this.productService.allProducts();
    const ids = new Set(supplier.productsSupplied);
    return all.filter((p) => ids.has(p.id));
  }

  // ==========================================
  // 2. PURCHASE ORDERS & WORKFLOW
  // ==========================================

  getPurchaseOrders(filter?: { supplierId?: number; status?: string }): PurchaseOrder[] {
    if (typeof localStorage === 'undefined') return [];
    const stored = localStorage.getItem(this.ORDERS_KEY);
    if (!stored) {
      const seeded = this.getSeedPurchaseOrders();
      localStorage.setItem(this.ORDERS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      let orders = JSON.parse(stored) as PurchaseOrder[];
      if (filter?.supplierId) {
        orders = orders.filter((o) => o.supplierId === filter.supplierId);
      }
      if (filter?.status && filter.status !== 'All') {
        orders = orders.filter((o) => o.status === filter.status);
      }
      return orders;
    } catch {
      return [];
    }
  }

  getPurchaseOrderById(id: number): PurchaseOrder | null {
    const all = this.getPurchaseOrders();
    return all.find((o) => o.id === id) ?? null;
  }

  createPurchaseOrder(data: {
    supplierId: number;
    orderDate: string;
    expectedDeliveryDate: string;
    items: Omit<PurchaseOrderItem, 'id' | 'receivedQuantity' | 'damagedQuantity' | 'rejectedQuantity'>[];
    discount?: number;
    tax?: number;
    deliveryCost?: number;
    notes?: string;
    createdBy?: string;
    status?: PurchaseOrderStatus;
  }): PurchaseOrder {
    const supplier = this.getSupplierById(data.supplierId);
    const supplierName = supplier?.name || 'Unknown Supplier';

    const orders = this.getPurchaseOrders();
    const nextId = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1001;
    const poNumber = `PO-2026-${String(nextId).padStart(4, '0')}`;

    const items: PurchaseOrderItem[] = data.items.map((item, idx) => ({
      ...item,
      id: idx + 1,
      receivedQuantity: 0,
      damagedQuantity: 0,
      rejectedQuantity: 0,
    }));

    const subtotal = items.reduce((acc, curr) => acc + curr.subtotal, 0);
    const discount = Number(data.discount) || 0;
    const tax = Number(data.tax) || 0;
    const deliveryCost = Number(data.deliveryCost) || 0;
    const total = Math.max(0, subtotal - discount + tax + deliveryCost);

    const now = new Date().toISOString();
    const newOrder: PurchaseOrder = {
      id: nextId,
      poNumber,
      supplierId: data.supplierId,
      supplierName,
      orderDate: data.orderDate || now.slice(0, 10),
      expectedDeliveryDate: data.expectedDeliveryDate,
      status: data.status || 'Draft',
      items,
      subtotal,
      discount,
      tax,
      deliveryCost,
      total,
      notes: data.notes || '',
      createdBy: data.createdBy || 'Admin',
      createdAt: now,
      updatedAt: now,
    };

    orders.unshift(newOrder);
    localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders));

    this.logActivity(data.supplierId, supplierName, 'PO Issued', `Purchase order ${poNumber} generated for Rs. ${total.toLocaleString()}`);
    this.refreshData();
    return newOrder;
  }

  updatePurchaseOrderStatus(orderId: number, status: PurchaseOrderStatus, approvedBy?: string): PurchaseOrder | null {
    const orders = this.getPurchaseOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) return null;

    const order = orders[index];
    order.status = status;
    order.updatedAt = new Date().toISOString();
    if (approvedBy) {
      order.approvedBy = approvedBy;
    }

    orders[index] = order;
    localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders));

    this.logActivity(order.supplierId, order.supplierName, 'Updated', `PO ${order.poNumber} status updated to ${status}`);
    this.refreshData();
    return order;
  }

  // ==========================================
  // 3. STOCK RECEIVING (GRN) & INVENTORY SYNC
  // ==========================================

  receiveStock(data: {
    purchaseOrderId: number;
    receiptDate: string;
    receivedBy: string;
    notes: string;
    items: Array<{
      productId: number;
      receivedQuantity: number;
      damagedQuantity: number;
      rejectedQuantity: number;
      notes?: string;
    }>;
  }): { success: boolean; message: string; receipt?: StockReceivingRecord } {
    const order = this.getPurchaseOrderById(data.purchaseOrderId);
    if (!order) return { success: false, message: 'Purchase Order not found.' };

    const receipts = this.getStockReceivingRecords();
    const nextId = receipts.length > 0 ? Math.max(...receipts.map((r) => r.id)) + 1 : 1;
    const receiptNumber = `GRN-2026-${String(nextId).padStart(4, '0')}`;

    let totalAccepted = 0;
    const receivingItems: StockReceivingItem[] = [];

    // 1. Process items and update order items tally
    for (const itemInput of data.items) {
      const orderItem = order.items.find((i) => i.productId === itemInput.productId);
      if (!orderItem) continue;

      const accepted = Math.max(0, Number(itemInput.receivedQuantity) || 0);
      const damaged = Math.max(0, Number(itemInput.damagedQuantity) || 0);
      const rejected = Math.max(0, Number(itemInput.rejectedQuantity) || 0);

      orderItem.receivedQuantity += accepted;
      orderItem.damagedQuantity += damaged;
      orderItem.rejectedQuantity += rejected;

      receivingItems.push({
        productId: orderItem.productId,
        productName: orderItem.productName,
        orderedQuantity: orderItem.quantity,
        receivedQuantity: accepted,
        damagedQuantity: damaged,
        rejectedQuantity: rejected,
        notes: itemInput.notes,
      });

      totalAccepted += accepted;

      // 2. Direct stock update in catalog for accepted units only
      if (accepted > 0) {
        const prod = this.productService.getProductById(orderItem.productId);
        if (prod) {
          const newStock = prod.stock + accepted;
          this.productService.updateProduct(orderItem.productId, { stock: newStock });
        }
      }
    }

    // 3. Check overall PO completion status
    const allComplete = order.items.every((i) => i.receivedQuantity >= i.quantity);
    const partiallyComplete = order.items.some((i) => i.receivedQuantity > 0);
    order.status = allComplete ? 'Received' : partiallyComplete ? 'Partially Received' : order.status;
    order.updatedAt = new Date().toISOString();

    const orders = this.getPurchaseOrders();
    const orderIdx = orders.findIndex((o) => o.id === order.id);
    if (orderIdx >= 0) {
      orders[orderIdx] = order;
      localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders));
    }

    // 4. Save Goods Receipt Record
    const record: StockReceivingRecord = {
      id: nextId,
      receiptNumber,
      purchaseOrderId: order.id,
      poNumber: order.poNumber,
      supplierId: order.supplierId,
      supplierName: order.supplierName,
      receiptDate: data.receiptDate || new Date().toISOString().slice(0, 10),
      receivedBy: data.receivedBy || 'Store Manager',
      items: receivingItems,
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
    };

    receipts.unshift(record);
    localStorage.setItem(this.RECEIPTS_KEY, JSON.stringify(receipts));

    // 5. Generate matching Supplier Invoice automatically upon stock receipt
    this.createInvoice({
      supplierId: order.supplierId,
      supplierName: order.supplierName,
      purchaseOrderId: order.id,
      poNumber: order.poNumber,
      invoiceDate: record.receiptDate,
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      amount: order.total,
      notes: `Invoice against Goods Receipt ${receiptNumber}`,
    });

    this.logActivity(
      order.supplierId,
      order.supplierName,
      'Stock Received',
      `Goods Receipt ${receiptNumber} accepted: ${totalAccepted} units added to store inventory.`
    );

    this.refreshData();
    return {
      success: true,
      message: `Stock successfully received under ${receiptNumber}. Catalog inventory updated.`,
      receipt: record,
    };
  }

  getStockReceivingRecords(): StockReceivingRecord[] {
    if (typeof localStorage === 'undefined') return [];
    const stored = localStorage.getItem(this.RECEIPTS_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored) as StockReceivingRecord[];
    } catch {
      return [];
    }
  }

  // ==========================================
  // 4. SUPPLIER INVOICES & PAYMENTS
  // ==========================================

  getInvoices(supplierId?: number): SupplierInvoice[] {
    if (typeof localStorage === 'undefined') return [];
    const stored = localStorage.getItem(this.INVOICES_KEY);
    if (!stored) {
      const seeded = this.getSeedInvoices();
      localStorage.setItem(this.INVOICES_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const all = JSON.parse(stored) as SupplierInvoice[];
      return supplierId ? all.filter((i) => i.supplierId === supplierId) : all;
    } catch {
      return [];
    }
  }

  createInvoice(data: Omit<SupplierInvoice, 'id' | 'invoiceNumber' | 'paidAmount' | 'outstandingAmount' | 'status' | 'createdAt'>): SupplierInvoice {
    const list = this.getInvoices();
    const nextId = list.length > 0 ? Math.max(...list.map((i) => i.id)) + 1 : 101;
    const invoiceNumber = `SINV-2026-${String(nextId).padStart(4, '0')}`;
    const amount = Number(data.amount) || 0;

    const invoice: SupplierInvoice = {
      ...data,
      id: nextId,
      invoiceNumber,
      amount,
      paidAmount: 0,
      outstandingAmount: amount,
      status: 'Unpaid',
      createdAt: new Date().toISOString(),
    };

    list.unshift(invoice);
    localStorage.setItem(this.INVOICES_KEY, JSON.stringify(list));

    // Update supplier current balance
    const supplier = this.getSupplierById(data.supplierId);
    if (supplier) {
      this.updateSupplier(data.supplierId, {
        currentBalance: supplier.currentBalance + amount,
      });
    }

    return invoice;
  }

  getPayments(supplierId?: number): SupplierPayment[] {
    if (typeof localStorage === 'undefined') return [];
    const stored = localStorage.getItem(this.PAYMENTS_KEY);
    if (!stored) {
      const seeded = this.getSeedPayments();
      localStorage.setItem(this.PAYMENTS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const all = JSON.parse(stored) as SupplierPayment[];
      return supplierId ? all.filter((p) => p.supplierId === supplierId) : all;
    } catch {
      return [];
    }
  }

  recordPayment(data: {
    supplierId: number;
    invoiceId?: number;
    amount: number;
    paymentMethod: SupplierPaymentMethod;
    transactionReference: string;
    paymentDate: string;
    notes?: string;
    recordedBy?: string;
  }): { success: boolean; message: string; payment?: SupplierPayment } {
    const supplier = this.getSupplierById(data.supplierId);
    if (!supplier) return { success: false, message: 'Supplier not found.' };

    const paymentAmount = Number(data.amount) || 0;
    if (paymentAmount <= 0) return { success: false, message: 'Payment amount must be greater than zero.' };

    const payments = this.getPayments();
    const nextId = payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 501;
    const paymentReference = `PAY-2026-${String(nextId).padStart(4, '0')}`;

    let linkedInvoiceNumber: string | undefined;

    // Apply payment to invoice if selected
    if (data.invoiceId) {
      const invoices = this.getInvoices();
      const invIdx = invoices.findIndex((i) => i.id === data.invoiceId);
      if (invIdx >= 0) {
        const inv = invoices[invIdx];
        linkedInvoiceNumber = inv.invoiceNumber;
        inv.paidAmount += paymentAmount;
        inv.outstandingAmount = Math.max(0, inv.amount - inv.paidAmount);
        inv.status = inv.outstandingAmount === 0 ? 'Paid' : 'Partially Paid';
        invoices[invIdx] = inv;
        localStorage.setItem(this.INVOICES_KEY, JSON.stringify(invoices));
      }
    }

    const newPayment: SupplierPayment = {
      id: nextId,
      paymentReference,
      supplierId: data.supplierId,
      supplierName: supplier.name,
      invoiceId: data.invoiceId,
      invoiceNumber: linkedInvoiceNumber,
      paymentDate: data.paymentDate || new Date().toISOString().slice(0, 10),
      amount: paymentAmount,
      paymentMethod: data.paymentMethod,
      transactionReference: data.transactionReference || 'N/A',
      notes: data.notes || '',
      recordedBy: data.recordedBy || 'Accounts Officer',
      createdAt: new Date().toISOString(),
    };

    payments.unshift(newPayment);
    localStorage.setItem(this.PAYMENTS_KEY, JSON.stringify(payments));

    // Reduce supplier outstanding balance
    this.updateSupplier(supplier.id, {
      currentBalance: Math.max(0, supplier.currentBalance - paymentAmount),
    });

    this.logActivity(
      supplier.id,
      supplier.name,
      'Payment Recorded',
      `Payment of Rs. ${paymentAmount.toLocaleString()} recorded via ${data.paymentMethod} (${paymentReference})`
    );

    this.refreshData();
    return {
      success: true,
      message: `Payment of Rs. ${paymentAmount.toLocaleString()} successfully recorded under ${paymentReference}.`,
      payment: newPayment,
    };
  }

  // ==========================================
  // 5. DASHBOARD STATS & ACTIVITY LOGS
  // ==========================================

  getDashboardStats(): SupplierDashboardStats {
    const suppliers = this.getSuppliers();
    const activeSuppliers = suppliers.filter((s) => s.status === 'Active').length;
    const inactiveSuppliers = suppliers.filter((s) => s.status === 'Inactive').length;

    // Unique products supplied across all suppliers
    const productSet = new Set<number>();
    suppliers.forEach((s) => s.productsSupplied?.forEach((p) => productSet.add(p)));

    const orders = this.getPurchaseOrders();
    const pendingOrders = orders.filter((o) => o.status === 'Draft' || o.status === 'Pending Approval' || o.status === 'Approved' || o.status === 'Ordered').length;
    const completedOrders = orders.filter((o) => o.status === 'Received').length;
    const totalPurchaseAmount = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);

    const outstandingSupplierPayments = suppliers.reduce((sum, s) => sum + (s.currentBalance || 0), 0);
    const recentActivities = this.getActivities().slice(0, 10);

    return {
      totalSuppliers: suppliers.length,
      activeSuppliers,
      inactiveSuppliers,
      totalProductsSupplied: productSet.size,
      totalPurchaseOrders: orders.length,
      pendingPurchaseOrders: pendingOrders,
      completedPurchaseOrders: completedOrders,
      totalPurchaseAmount,
      outstandingSupplierPayments,
      recentActivities,
    };
  }

  getActivities(): SupplierActivity[] {
    if (typeof localStorage === 'undefined') return [];
    const stored = localStorage.getItem(this.ACTIVITIES_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored) as SupplierActivity[];
    } catch {
      return [];
    }
  }

  private logActivity(supplierId: number, supplierName: string, type: SupplierActivity['activityType'], description: string): void {
    if (typeof localStorage === 'undefined') return;
    const list = this.getActivities();
    const activity: SupplierActivity = {
      id: Date.now(),
      supplierId,
      supplierName,
      activityType: type,
      description,
      timestamp: new Date().toISOString(),
      performedBy: 'Velji Mart Admin',
    };
    list.unshift(activity);
    localStorage.setItem(this.ACTIVITIES_KEY, JSON.stringify(list.slice(0, 50)));
  }

  // ==========================================
  // 6. CSV EXPORTS & REPORTING
  // ==========================================

  exportSuppliersToCsv(): string {
    const list = this.getSuppliers();
    const headers = ['Supplier ID', 'Code', 'Company Name', 'Contact Person', 'Phone', 'Email', 'City', 'Province', 'Category', 'Products Count', 'Outstanding Balance (PKR)', 'Status'];
    const rows = list.map((s) => [
      s.id,
      s.supplierCode,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.contactPerson}"`,
      s.phone,
      s.email,
      s.city,
      s.province,
      `"${s.category}"`,
      s.productsSupplied.length,
      s.currentBalance,
      s.status,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  exportPurchaseOrdersToCsv(): string {
    const list = this.getPurchaseOrders();
    const headers = ['PO Number', 'Supplier Name', 'Order Date', 'Expected Date', 'Status', 'Items Count', 'Subtotal', 'Tax', 'Discount', 'Total (PKR)'];
    const rows = list.map((o) => [
      o.poNumber,
      `"${o.supplierName.replace(/"/g, '""')}"`,
      o.orderDate,
      o.expectedDeliveryDate,
      o.status,
      o.items.length,
      o.subtotal,
      o.tax,
      o.discount,
      o.total,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  exportPaymentsToCsv(): string {
    const list = this.getPayments();
    const headers = ['Reference', 'Supplier Name', 'Invoice #', 'Payment Date', 'Method', 'Transaction Ref', 'Amount (PKR)', 'Recorded By'];
    const rows = list.map((p) => [
      p.paymentReference,
      `"${p.supplierName.replace(/"/g, '""')}"`,
      p.invoiceNumber || 'N/A',
      p.paymentDate,
      p.paymentMethod,
      p.transactionReference,
      p.amount,
      p.recordedBy,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  getLowStockProductsForSupplierReorder(): StoreProduct[] {
    const all = this.productService.allProducts();
    // Return products with stock <= 15
    return all.filter((p) => p.stock <= 15).sort((a, b) => a.stock - b.stock);
  }

  private saveSuppliersToStorage(list: Supplier[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(list));
    }
  }

  // ==========================================
  // SEED DATA GENERATORS
  // ==========================================

  private getSeedSuppliers(): Supplier[] {
    return [
      {
        id: 1,
        supplierCode: 'SUP-001',
        name: 'Malir Valley Organic Farm Co-op',
        contactPerson: 'Ali Hassan',
        phone: '+92 300 1234567',
        email: 'supply@greenvalley.pk',
        address: 'Deh Malir & Damloti Well Fields, Farm Road',
        city: 'Karachi',
        province: 'Sindh',
        country: 'Pakistan',
        taxNumber: 'NTN-7489201-3',
        category: 'Fresh Fruits & Vegetables',
        productsSupplied: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        paymentTerms: 'Net 15 Days',
        bankDetails: {
          bankName: 'Habib Bank Limited (HBL)',
          accountTitle: 'Malir Organic Farms Co-op',
          accountNumber: '00427901588203',
          iban: 'PK36HABB0000427901588203',
        },
        openingBalance: 0,
        currentBalance: 0,
        status: 'Active',
        notes: 'Primary certified daily harvested farm produce partner for Karachi distribution.',
        createdAt: '2024-01-15T08:00:00Z',
        updatedAt: '2026-10-20T10:00:00Z',
        isDeleted: false,
        portalUserEmail: 'supply@greenvalley.pk',
      },
      {
        id: 2,
        supplierCode: 'SUP-002',
        name: 'Sindh Spice & Kunri Chilli Co-op',
        contactPerson: 'Zulfiqar Ali Memon',
        phone: '+92 300 4445566',
        email: 'spices@sindhmasalay.pk',
        address: 'Kunri Asia Chilli Mandi & Dandi Bazar',
        city: 'Umerkot',
        province: 'Sindh',
        country: 'Pakistan',
        taxNumber: 'NTN-5928174-8',
        category: 'Spices & Natural Masalay',
        productsSupplied: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
        paymentTerms: 'Net 30 Days',
        bankDetails: {
          bankName: 'Meezan Bank Limited',
          accountTitle: 'Sindh Spice Producers Consortium',
          accountNumber: '02810104829104',
          iban: 'PK88MEZN0002810104829104',
        },
        openingBalance: 45000,
        currentBalance: 45000,
        status: 'Active',
        notes: 'Sole origin producer for cold stone-ground haldi, kunri long chilli, and 39 natural whole & powdered spices.',
        createdAt: '2024-02-10T08:00:00Z',
        updatedAt: '2026-10-22T10:00:00Z',
        isDeleted: false,
        portalUserEmail: 'spices@sindhmasalay.pk',
      },
      {
        id: 3,
        supplierCode: 'SUP-003',
        name: 'Punjab Heritage Grain & Chakki Mills',
        contactPerson: 'Ayesha Noor',
        phone: '+92 300 1112233',
        email: 'harvest@nature.pk',
        address: 'Sargodha Road Chakki Complex, Grain Market',
        city: 'Faisalabad',
        province: 'Punjab',
        country: 'Pakistan',
        taxNumber: 'NTN-3829104-5',
        category: 'Grains, Atta & Pulses',
        productsSupplied: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
        paymentTerms: 'Net 15 Days',
        bankDetails: {
          bankName: 'Bank Alfalah Islamic',
          accountTitle: 'Punjab Heritage Grain Mills',
          accountNumber: '550192847101',
          iban: 'PK12ALFH0000550192847101',
        },
        openingBalance: 28000,
        currentBalance: 28000,
        status: 'Active',
        notes: 'Certified stone-ground chakki whole wheat flour, unpolished desi pulses, and kernel basmati rice.',
        createdAt: '2024-03-05T08:00:00Z',
        updatedAt: '2026-10-21T10:00:00Z',
        isDeleted: false,
        portalUserEmail: 'harvest@nature.pk',
      },
      {
        id: 4,
        supplierCode: 'SUP-004',
        name: 'Cholistan & Thar Natural Dairy Producers',
        contactPerson: 'Ghulam Rasool',
        phone: '+92 301 8889900',
        email: 'dairy@cholistanfarms.pk',
        address: 'Pastoral Dairy Belt, Rohri Bypass',
        city: 'Sukkur',
        province: 'Sindh',
        country: 'Pakistan',
        taxNumber: 'NTN-8291047-1',
        category: 'Organic Dairy & Desi Ghee',
        productsSupplied: [51, 52, 53, 54, 55],
        paymentTerms: 'Cash on Delivery',
        bankDetails: {
          bankName: 'MCB Bank Limited',
          accountTitle: 'Cholistan Dairy Enterprise',
          accountNumber: '110293847182',
          iban: 'PK45MUCB0000110293847182',
        },
        openingBalance: 15000,
        currentBalance: 15000,
        status: 'Active',
        notes: 'Pure bilona churned desi cow and buffalo ghee, farm butter, and grass-fed dairy.',
        createdAt: '2024-04-12T08:00:00Z',
        updatedAt: '2026-10-18T10:00:00Z',
        isDeleted: false,
      },
      {
        id: 5,
        supplierCode: 'SUP-005',
        name: 'Karakoram & Hunza Pure Dry Fruits',
        contactPerson: 'Karim Baig',
        phone: '+92 345 7776655',
        email: 'orders@hunzadryfruits.pk',
        address: 'Altit Fort Bazaar, Central Hunza',
        city: 'Gilgit',
        province: 'Gilgit-Baltistan',
        country: 'Pakistan',
        taxNumber: 'NTN-4910283-6',
        category: 'Dry Fruits, Seeds & Nuts',
        productsSupplied: [56, 57, 58, 59, 60, 61, 62, 63, 64, 65],
        paymentTerms: 'Advance 50%',
        bankDetails: {
          bankName: 'United Bank Limited (UBL)',
          accountTitle: 'Hunza Natural Growers Syndicate',
          accountNumber: '091827364512',
          iban: 'PK90UNIL0000091827364512',
        },
        openingBalance: 62000,
        currentBalance: 62000,
        status: 'Active',
        notes: 'Hand-picked organic sweet almonds, sun-dried apricots, walnuts, pine nuts, and nutrient seeds.',
        createdAt: '2024-05-18T08:00:00Z',
        updatedAt: '2026-10-24T10:00:00Z',
        isDeleted: false,
      },
      {
        id: 6,
        supplierCode: 'SUP-006',
        name: 'Indus Valley Sugarcane & Jaggery Works',
        contactPerson: 'Chaudhry Tariq',
        phone: '+92 321 4455667',
        email: 'gur@indusjaggery.pk',
        address: 'Sugar Mill Road, Jhelum River Belt',
        city: 'Mandi Bahauddin',
        province: 'Punjab',
        country: 'Pakistan',
        taxNumber: 'NTN-6710294-2',
        category: 'Natural Food Essentials',
        productsSupplied: [66, 67, 68, 69, 70],
        paymentTerms: 'Net 15 Days',
        bankDetails: {
          bankName: 'Faysal Bank',
          accountTitle: 'Indus Sugarcane Products',
          accountNumber: '301928475610',
          iban: 'PK23FAYS0000301928475610',
        },
        openingBalance: 0,
        currentBalance: 0,
        status: 'Active',
        notes: 'Unrefined sugarcane desi gur, natural shakkar, wild forest honey, and edible gum katira.',
        createdAt: '2024-06-01T08:00:00Z',
        updatedAt: '2026-10-25T10:00:00Z',
        isDeleted: false,
      },
    ];
  }

  private getSeedPurchaseOrders(): PurchaseOrder[] {
    return [
      {
        id: 1001,
        poNumber: 'PO-2026-1001',
        supplierId: 2,
        supplierName: 'Sindh Spice & Kunri Chilli Co-op',
        orderDate: '2026-10-18',
        expectedDeliveryDate: '2026-10-25',
        status: 'Received',
        items: [
          {
            id: 1,
            productId: 13,
            productName: 'Sabut Kali Mirch (Black Peppercorns) 100g',
            sku: 'SPICE-001-100G',
            category: 'Spices & Natural Masalay',
            unit: '100g pack',
            quantity: 50,
            unitPurchasePrice: 210,
            subtotal: 10500,
            receivedQuantity: 50,
            damagedQuantity: 0,
            rejectedQuantity: 0,
          },
          {
            id: 2,
            productId: 21,
            productName: 'Haldi Powder (Pure Stone-ground Turmeric) 200g',
            sku: 'SPICE-021-200G',
            category: 'Spices & Natural Masalay',
            unit: '200g pack',
            quantity: 60,
            unitPurchasePrice: 150,
            subtotal: 9000,
            receivedQuantity: 60,
            damagedQuantity: 0,
            rejectedQuantity: 0,
          },
        ],
        subtotal: 19500,
        discount: 500,
        tax: 0,
        deliveryCost: 800,
        total: 19800,
        notes: 'Kunri autumn harvest dispatch. Batch laboratory tested for 0% synthetic adulterants.',
        createdBy: 'Aarmish Admin',
        approvedBy: 'Aarmish Admin',
        createdAt: '2026-10-18T10:00:00Z',
        updatedAt: '2026-10-25T14:30:00Z',
      },
      {
        id: 1002,
        poNumber: 'PO-2026-1002',
        supplierId: 1,
        supplierName: 'Malir Valley Organic Farm Co-op',
        orderDate: '2026-10-26',
        expectedDeliveryDate: '2026-10-29',
        status: 'Ordered',
        items: [
          {
            id: 1,
            productId: 1,
            productName: 'Fresh Palak (Organic Spinach)',
            sku: 'VEG-001',
            category: 'Fresh Fruits & Vegetables',
            unit: '1 kg bundle',
            quantity: 80,
            unitPurchasePrice: 65,
            subtotal: 5200,
            receivedQuantity: 0,
            damagedQuantity: 0,
            rejectedQuantity: 0,
          },
          {
            id: 2,
            productId: 4,
            productName: 'Desi Garlic (Unbleached Bulbs)',
            sku: 'VEG-004',
            category: 'Fresh Fruits & Vegetables',
            unit: '1 kg pack',
            quantity: 40,
            unitPurchasePrice: 220,
            subtotal: 8800,
            receivedQuantity: 0,
            damagedQuantity: 0,
            rejectedQuantity: 0,
          },
        ],
        subtotal: 14000,
        discount: 0,
        tax: 0,
        deliveryCost: 500,
        total: 14500,
        notes: 'Morning dispatch scheduled for warehouse delivery at 7:00 AM.',
        createdBy: 'Aarmish Admin',
        approvedBy: 'Aarmish Admin',
        createdAt: '2026-10-26T09:00:00Z',
        updatedAt: '2026-10-26T11:00:00Z',
      },
    ];
  }

  private getSeedInvoices(): SupplierInvoice[] {
    return [
      {
        id: 101,
        invoiceNumber: 'SINV-2026-0101',
        supplierId: 2,
        supplierName: 'Sindh Spice & Kunri Chilli Co-op',
        purchaseOrderId: 1001,
        poNumber: 'PO-2026-1001',
        invoiceDate: '2026-10-25',
        dueDate: '2026-11-09',
        amount: 19800,
        paidAmount: 0,
        outstandingAmount: 19800,
        status: 'Unpaid',
        notes: 'Invoice against PO-2026-1001 delivered to Central Warehouse Karachi.',
        createdAt: '2026-10-25T15:00:00Z',
      },
    ];
  }

  private getSeedPayments(): SupplierPayment[] {
    return [
      {
        id: 501,
        paymentReference: 'PAY-2026-0501',
        supplierId: 1,
        supplierName: 'Malir Valley Organic Farm Co-op',
        paymentDate: '2026-10-15',
        amount: 25000,
        paymentMethod: 'Online Raast / IBFT',
        transactionReference: 'RAAST-849201948192',
        notes: 'Bi-weekly farm harvest settlement for October week 1 & 2 dispatches.',
        recordedBy: 'Accounts Officer',
        createdAt: '2026-10-15T12:00:00Z',
      },
    ];
  }
}
