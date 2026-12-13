import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { StoreProduct } from '../services/product.service';
import {
  GoodsReceipt,
  PurchaseInventoryService,
  PurchaseOrder,
  PurchaseOrderItem,
  PurchaseStatus,
  Supplier,
} from '../services/purchase-inventory.service';

@Component({
  selector: 'app-purchase-management',
  imports: [FormsModule, RouterLink],
  templateUrl: './purchase-management.html',
  styleUrl: './purchase-management.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PurchaseManagement implements OnInit {
  suppliers: Supplier[] = [];
  orders: PurchaseOrder[] = [];
  products: StoreProduct[] = [];
  receipts: GoodsReceipt[] = [];
  editingSupplierId: number | null = null;
  supplierForm = {
    id: 0,
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    status: 'Active' as 'Active' | 'Inactive',
    notes: '',
  };

  orderForm = {
    supplierId: 0,
    orderDate: '',
    expectedDeliveryDate: '',
    notes: '',
  };

  selectedOrderId: number | null = null;
  selectedOrderItems: PurchaseOrderItem[] = [];
  receiptForm = {
    purchaseOrderId: 0,
    receiptDate: '',
    staffMember: '',
    acceptedQuantity: 0,
    rejectedQuantity: 0,
    damagedQuantity: 0,
    missingQuantity: 0,
    notes: '',
  };

  draftMode = false;
  statusOptions: PurchaseStatus[] = [
    'Draft',
    'Pending Approval',
    'Approved',
    'Ordered',
    'Partially Received',
    'Received',
    'Cancelled',
  ];

  summary: ReturnType<PurchaseInventoryService['getInventorySummary']>;
  productsTable: ReturnType<PurchaseInventoryService['getInventoryTable']>;

  constructor(
    private readonly purchaseInventoryService: PurchaseInventoryService,
    private readonly authService: AuthService,
  ) {
    this.summary = this.purchaseInventoryService.getInventorySummary();
    this.productsTable = this.purchaseInventoryService.getInventoryTable();
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.suppliers = this.purchaseInventoryService.getSuppliers();
    this.orders = this.purchaseInventoryService.getPurchaseOrders();
    this.products = this.purchaseInventoryService.getProductsEligibleForPurchase();
    this.receipts = this.purchaseInventoryService.getGoodsReceipts();
    if (!this.orderForm.orderDate) {
      this.orderForm.orderDate = new Date().toISOString().slice(0, 10);
    }
    if (!this.orderForm.expectedDeliveryDate) {
      const future = new Date();
      future.setDate(future.getDate() + 7);
      this.orderForm.expectedDeliveryDate = future.toISOString().slice(0, 10);
    }
  }

  formatCurrency(value: number): string {
    return 'PKR ' + value.toLocaleString('en-PK');
  }

  totalPurchaseOrders(): number {
    return this.orders.length;
  }

  draftPurchaseOrders(): number {
    return this.orders.filter((order) => order.status === 'Draft').length;
  }

  pendingApprovals(): number {
    return this.orders.filter((order) => order.status === 'Pending Approval').length;
  }

  orderedCount(): number {
    return this.orders.filter((order) => order.status === 'Ordered' || order.status === 'Approved').length;
  }

  partiallyReceived(): number {
    return this.orders.filter((order) => order.status === 'Partially Received').length;
  }

  fullyReceived(): number {
    return this.orders.filter((order) => order.status === 'Received').length;
  }

  totalPurchaseValue(): number {
    return this.orders.reduce((sum, order) => sum + order.total, 0);
  }

  recentPurchaseActivity(): PurchaseOrder[] {
    return this.purchaseInventoryService.getRecentPurchaseActivity();
  }

  addSupplier(): void {
    if (!this.supplierForm.name || !this.supplierForm.contactPerson || !this.supplierForm.phone || !this.supplierForm.address) {
      alert('Please complete all required supplier fields.');
      return;
    }

    const duplicate = this.suppliers.some(
      (supplier) =>
        supplier.name.toLowerCase() === this.supplierForm.name.trim().toLowerCase() &&
        supplier.id !== this.supplierForm.id,
    );

    if (duplicate) {
      alert('A supplier with the same name already exists.');
      return;
    }

    const saved = this.purchaseInventoryService.saveSupplier(this.supplierForm as Partial<Supplier>);
    if (!saved) {
      alert('Unable to save supplier. Please check the details and try again.');
      return;
    }

    this.resetSupplierForm();
    this.loadData();
    alert('Supplier saved successfully.');
  }

  editSupplier(supplier: Supplier): void {
    this.editingSupplierId = supplier.id;
    this.supplierForm = {
      id: supplier.id,
      name: supplier.name,
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      status: supplier.status,
      notes: supplier.notes,
    };
  }

  deleteSupplier(supplierId: number): void {
    if (!confirm('Delete this supplier record?')) return;
    this.purchaseInventoryService.deleteSupplier(supplierId);
    this.loadData();
  }

  resetSupplierForm(): void {
    this.editingSupplierId = null;
    this.supplierForm = {
      id: 0,
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      status: 'Active',
      notes: '',
    };
  }

  createOrder(status: 'Draft' | 'Pending Approval' | 'Approved' | 'Ordered' = 'Draft'): void {
    if (!this.orderForm.supplierId || !this.orderForm.orderDate || !this.orderForm.expectedDeliveryDate) {
      alert('Please choose a supplier and order dates before saving the order.');
      return;
    }

    const items = this.selectedOrderItems;
    if (!items.length) {
      alert('Add at least one approved product to the purchase order.');
      return;
    }

    const supplier = this.suppliers.find((entry) => entry.id === this.orderForm.supplierId);
    const saved = this.purchaseInventoryService.createPurchaseOrder({
      supplierId: Number(this.orderForm.supplierId),
      supplierName: supplier?.name ?? 'Supplier',
      orderDate: this.orderForm.orderDate,
      expectedDeliveryDate: this.orderForm.expectedDeliveryDate,
      notes: this.orderForm.notes,
      items,
      createdBy: this.authService.getUsername() || 'admin',
      status,
    });

    this.orders = this.purchaseInventoryService.getPurchaseOrders();
    this.clearOrderDraft();
    alert(`Purchase order ${saved.poNumber} saved as ${status}.`);
  }

  addOrderItem(product: StoreProduct): void {
    const existing = this.selectedOrderItems.find((item) => item.productId === product.id);
    if (existing) {
      existing.quantity += 1;
      existing.total = existing.quantity * existing.unitPrice;
      return;
    }

    this.selectedOrderItems.push({
      id: Date.now() + Math.random(),
      productId: product.id,
      productName: product.name,
      sku: `VEL-${String(product.id).padStart(4, '0')}`,
      category: product.category,
      quantity: 1,
      unit: product.unit,
      unitPrice: product.price,
      total: product.price,
      receivedQuantity: 0,
      rejectedQuantity: 0,
      damagedQuantity: 0,
    });
  }

  updateOrderItem(itemId: number, field: 'quantity' | 'unitPrice', value: number): void {
    const item = this.selectedOrderItems.find((entry) => entry.id === itemId);
    if (!item) return;
    item[field] = Math.max(0, value);
    item.total = item.quantity * item.unitPrice;
  }

  removeOrderItem(itemId: number): void {
    this.selectedOrderItems = this.selectedOrderItems.filter((item) => item.id !== itemId);
  }

  orderSubtotal(): number {
    return this.selectedOrderItems.reduce((sum, item) => sum + item.total, 0);
  }

  clearOrderDraft(): void {
    this.selectedOrderItems = [];
    this.orderForm = {
      supplierId: 0,
      orderDate: new Date().toISOString().slice(0, 10),
      expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      notes: '',
    };
  }

  approveOrder(order: PurchaseOrder): void {
    const updated = this.purchaseInventoryService.updatePurchaseOrderStatus(order.id, 'Approved');
    if (updated) {
      this.orders = this.purchaseInventoryService.getPurchaseOrders();
      alert(`Purchase order ${updated.poNumber} approved.`);
    }
  }

  markOrdered(order: PurchaseOrder): void {
    const updated = this.purchaseInventoryService.updatePurchaseOrderStatus(order.id, 'Ordered');
    if (updated) {
      this.orders = this.purchaseInventoryService.getPurchaseOrders();
      alert(`Purchase order ${updated.poNumber} marked as ordered.`);
    }
  }

  cancelOrder(order: PurchaseOrder): void {
    if (!confirm('Cancel this purchase order?')) return;
    const updated = this.purchaseInventoryService.updatePurchaseOrderStatus(order.id, 'Cancelled');
    if (updated) {
      this.orders = this.purchaseInventoryService.getPurchaseOrders();
    }
  }

  selectOrder(order: PurchaseOrder): void {
    this.selectedOrderId = order.id;
    this.receiptForm = {
      purchaseOrderId: order.id,
      receiptDate: new Date().toISOString().slice(0, 10),
      staffMember: this.authService.getUsername() || 'Staff',
      acceptedQuantity: 0,
      rejectedQuantity: 0,
      damagedQuantity: 0,
      missingQuantity: 0,
      notes: '',
    };
  }

  submitGoodsReceipt(): void {
    if (!this.receiptForm.purchaseOrderId) {
      alert('Select a purchase order to receive goods.');
      return;
    }

    const order = this.orders.find((entry) => entry.id === this.receiptForm.purchaseOrderId);
    if (!order) {
      alert('Purchase order not found.');
      return;
    }

    const totalOrdered = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalReceived = this.receipts
      .filter((entry) => entry.purchaseOrderId === order.id)
      .reduce((sum, entry) => sum + entry.acceptedQuantity, 0);

    if (this.receiptForm.acceptedQuantity + totalReceived > totalOrdered) {
      alert('Accepted quantity exceeds the ordered quantity.');
      return;
    }

    const saved = this.purchaseInventoryService.createGoodsReceipt({
      purchaseOrderId: this.receiptForm.purchaseOrderId,
      receiptDate: this.receiptForm.receiptDate,
      staffMember: this.receiptForm.staffMember,
      acceptedQuantity: this.receiptForm.acceptedQuantity,
      rejectedQuantity: this.receiptForm.rejectedQuantity,
      damagedQuantity: this.receiptForm.damagedQuantity,
      missingQuantity: this.receiptForm.missingQuantity,
      notes: this.receiptForm.notes,
    });

    if (!saved) {
      alert('Receipt validation failed. Please confirm quantities and retry.');
      return;
    }

    this.receipts = this.purchaseInventoryService.getGoodsReceipts();
    this.orders = this.purchaseInventoryService.getPurchaseOrders();
    alert(`Goods receipt ${saved.reference} recorded successfully.`);
  }

  activeSupplierCount(): number {
    return this.suppliers.filter((supplier) => supplier.status === 'Active').length;
  }


  getInventorySummary(): ReturnType<PurchaseInventoryService['getInventorySummary']> {
    return this.purchaseInventoryService.getInventorySummary();
  }
}
