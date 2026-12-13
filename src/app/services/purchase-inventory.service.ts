import { Injectable } from '@angular/core';
import { ProductService, StoreProduct } from './product.service';

export type SupplierStatus = 'Active' | 'Inactive';
export type PurchaseStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Ordered'
  | 'Partially Received'
  | 'Received'
  | 'Cancelled';

export interface Supplier {
  id: number;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  status: SupplierStatus;
  notes: string;
  createdAt: string;
}

export interface PurchaseOrderItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
  receivedQuantity: number;
  rejectedQuantity: number;
  damagedQuantity: number;
}

export interface GoodsReceipt {
  id: number;
  purchaseOrderId: number;
  receiptDate: string;
  staffMember: string;
  acceptedQuantity: number;
  rejectedQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  notes: string;
  createdAt: string;
  reference: string;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: PurchaseStatus;
  notes: string;
  items: PurchaseOrderItem[];
  createdBy: string;
  subtotal: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  type: 'Purchase Receipt' | 'Adjustment' | 'Sale' | 'Cancel' | 'Damage' | 'Spoilage' | 'Expired' | 'Transfer';
  reference: string;
  movementDate: string;
  unitCost: number;
  notes: string;
}

export interface InventoryProductSummary {
  productId: number;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  unit: string;
  availableQuantity: number;
  reservedQuantity: number;
  reorderLevel: number;
  purchaseCost: number;
  sellingPrice: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastStockMovement: string;
  approved: boolean;
  image?: string;
}

@Injectable({ providedIn: 'root' })
export class PurchaseInventoryService {
  private readonly SUPPLIERS_KEY = 'velji-suppliers';
  private readonly PURCHASE_ORDERS_KEY = 'velji-purchase-orders';
  private readonly RECEIPTS_KEY = 'velji-goods-receipts';
  private readonly STOCK_MOVEMENTS_KEY = 'velji-stock-movements';

  private readonly approvedCategories = new Set([
    'Fruits',
    'Vegetables',
    'Atta & Natural Flour',
    'Sugarcane & Natural Sweeteners',
    'Spices & Natural Masalay',
    'Herbs and Leafy Greens',
    'Pulses and Legumes',
    'Grains and Cereals',
    'Cheese',
    'Other Dairy',
    'Dairy and Eggs',
    'Seeds',
    'Dry Fruits and Nuts',
    'Natural Food Essentials',
    'Gond Katira and Traditional Ingredients',
    'Neem and Botanical Products',
  ]);

  constructor(private readonly productService: ProductService) {}

  getApprovedCategories(): string[] {
    return [...this.approvedCategories];
  }

  isApprovedProduct(product: StoreProduct): boolean {
    return this.approvedCategories.has(product.category);
  }

  getSuppliers(): Supplier[] {
    const stored = localStorage.getItem(this.SUPPLIERS_KEY);
    if (!stored) {
      const seeded: Supplier[] = [
        {
          id: 1,
          name: 'Green Valley Farms',
          contactPerson: 'Ali Hassan',
          phone: '+923001234567',
          email: 'supply@greenvalley.pk',
          address: 'Karachi East, Sindh',
          status: 'Active',
          notes: 'Fresh fruits and vegetables from Sindh farms',
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          name: 'Nature Harvest Co.',
          contactPerson: 'Ayesha Noor',
          phone: '+923001112233',
          email: 'harvest@nature.pk',
          address: 'Lahore, Punjab',
          status: 'Active',
          notes: 'Whole grains, seeds, flours, and natural staples',
          createdAt: new Date().toISOString(),
        },
        {
          id: 3,
          name: 'Sindh Spice & Masala Co-op',
          contactPerson: 'Zulfiqar Ali Memon',
          phone: '+923004445566',
          email: 'spices@sindhmasalay.pk',
          address: 'Dandi Bazar & Kunri Chilli Market, Sindh',
          status: 'Active',
          notes: 'Authentic whole spices, cold stone-ground haldi, red chillies, and traditional degi masala blends',
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(seeded));
      return seeded;
    }

    try {
      const parsed = JSON.parse(stored) as Supplier[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveSupplier(supplier: Partial<Supplier>): Supplier | null {
    const suppliers = this.getSuppliers();
    const normalizedName = supplier.name?.trim();
    const duplicate = suppliers.some(
      (entry) =>
        entry.id !== supplier.id &&
        entry.name.toLowerCase() === normalizedName?.toLowerCase() &&
        entry.status === 'Active'
    );

    if (!normalizedName || duplicate) {
      return null;
    }

    if (supplier.id) {
      const index = suppliers.findIndex((entry) => entry.id === supplier.id);
      if (index === -1) return null;
      suppliers[index] = { ...suppliers[index], ...supplier, name: normalizedName } as Supplier;
      localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(suppliers));
      return suppliers[index];
    }

    const next: Supplier = {
      id: Date.now(),
      name: normalizedName,
      contactPerson: supplier.contactPerson?.trim() ?? '',
      phone: supplier.phone?.trim() ?? '',
      email: supplier.email?.trim() ?? '',
      address: supplier.address?.trim() ?? '',
      status: supplier.status ?? 'Active',
      notes: supplier.notes?.trim() ?? '',
      createdAt: new Date().toISOString(),
    };

    suppliers.unshift(next);
    localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(suppliers));
    return next;
  }

  deleteSupplier(supplierId: number): boolean {
    const suppliers = this.getSuppliers();
    const index = suppliers.findIndex((supplier) => supplier.id === supplierId);
    if (index === -1) return false;
    suppliers.splice(index, 1);
    localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(suppliers));
    return true;
  }

  getProductsEligibleForPurchase(): StoreProduct[] {
    return this.productService
      .allProducts()
      .filter((product) => this.isApprovedProduct(product))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  getPurchaseOrders(): PurchaseOrder[] {
    const stored = localStorage.getItem(this.PURCHASE_ORDERS_KEY);
    if (!stored) {
      return [];
    }

    try {
      return (JSON.parse(stored) as PurchaseOrder[]) ?? [];
    } catch {
      return [];
    }
  }

  savePurchaseOrder(order: PurchaseOrder): PurchaseOrder {
    const orders = this.getPurchaseOrders();
    const index = orders.findIndex((entry) => entry.id === order.id);
    if (index >= 0) {
      orders[index] = order;
    } else {
      orders.unshift(order);
    }
    localStorage.setItem(this.PURCHASE_ORDERS_KEY, JSON.stringify(orders));
    return order;
  }

  createPurchaseOrder(payload: {
    supplierId: number;
    supplierName: string;
    orderDate: string;
    expectedDeliveryDate: string;
    notes: string;
    items: PurchaseOrderItem[];
    createdBy: string;
    status?: PurchaseStatus;
  }): PurchaseOrder {
    const subtotal = payload.items.reduce((total, item) => total + item.total, 0);
    const order: PurchaseOrder = {
      id: Date.now(),
      poNumber: `PO-${Date.now().toString().slice(-6)}`,
      supplierId: payload.supplierId,
      supplierName: payload.supplierName,
      orderDate: payload.orderDate,
      expectedDeliveryDate: payload.expectedDeliveryDate,
      status: payload.status ?? 'Draft',
      notes: payload.notes,
      items: payload.items,
      createdBy: payload.createdBy,
      subtotal,
      total: subtotal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return this.savePurchaseOrder(order);
  }

  updatePurchaseOrderStatus(orderId: number, status: PurchaseStatus): PurchaseOrder | null {
    const orders = this.getPurchaseOrders();
    const index = orders.findIndex((entry) => entry.id === orderId);
    if (index === -1) return null;

    orders[index] = {
      ...orders[index],
      status,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(this.PURCHASE_ORDERS_KEY, JSON.stringify(orders));
    return orders[index];
  }

  getGoodsReceipts(): GoodsReceipt[] {
    const stored = localStorage.getItem(this.RECEIPTS_KEY);
    if (!stored) return [];
    try {
      return (JSON.parse(stored) as GoodsReceipt[]) ?? [];
    } catch {
      return [];
    }
  }

  saveGoodsReceipt(receipt: GoodsReceipt): GoodsReceipt {
    const receipts = this.getGoodsReceipts();
    const existingIndex = receipts.findIndex((entry) => entry.id === receipt.id);
    if (existingIndex >= 0) {
      receipts[existingIndex] = receipt;
    } else {
      receipts.unshift(receipt);
    }
    localStorage.setItem(this.RECEIPTS_KEY, JSON.stringify(receipts));
    return receipt;
  }

  createGoodsReceipt(payload: {
    purchaseOrderId: number;
    receiptDate: string;
    staffMember: string;
    acceptedQuantity: number;
    rejectedQuantity: number;
    damagedQuantity: number;
    missingQuantity: number;
    notes: string;
  }): GoodsReceipt | null {
    const orders = this.getPurchaseOrders();
    const order = orders.find((entry) => entry.id === payload.purchaseOrderId);
    if (!order) return null;

    const totalOrdered = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const alreadyReceived = this.getGoodsReceipts()
      .filter((entry) => entry.purchaseOrderId === payload.purchaseOrderId)
      .reduce((sum, entry) => sum + entry.acceptedQuantity, 0);

    if (payload.acceptedQuantity < 0 || payload.rejectedQuantity < 0 || payload.damagedQuantity < 0 || payload.missingQuantity < 0) {
      return null;
    }

    if (alreadyReceived + payload.acceptedQuantity > totalOrdered) {
      return null;
    }

    const accepted = payload.acceptedQuantity;
    const receipt: GoodsReceipt = {
      id: Date.now(),
      purchaseOrderId: order.id,
      receiptDate: payload.receiptDate,
      staffMember: payload.staffMember,
      acceptedQuantity: accepted,
      rejectedQuantity: payload.rejectedQuantity,
      damagedQuantity: payload.damagedQuantity,
      missingQuantity: payload.missingQuantity,
      notes: payload.notes,
      createdAt: new Date().toISOString(),
      reference: `RCPT-${Date.now().toString().slice(-6)}`,
    };

    const savedReceipt = this.saveGoodsReceipt(receipt);
    if (accepted > 0) {
      const productGroups = new Map<number, number>();
      for (const item of order.items) {
        const itemReceived = Math.min(item.quantity, accepted);
        productGroups.set(item.productId, itemReceived);
      }

      productGroups.forEach((quantity, productId) => {
        const product = this.productService.getProductById(productId);
        if (!product) return;
        const totalQty = product.stock + quantity;
        this.productService.updateProduct(productId, { stock: totalQty });
        this.recordStockMovement({
          productId,
          productName: product.name,
          quantity,
          type: 'Purchase Receipt',
          reference: savedReceipt.reference,
          movementDate: savedReceipt.receiptDate,
          unitCost: order.items.find((item) => item.productId === productId)?.unitPrice ?? product.price,
          notes: `Purchase receipt for ${order.poNumber}`,
        });
      });
    }

    const totalReceived = this.getGoodsReceipts()
      .filter((entry) => entry.purchaseOrderId === order.id)
      .reduce((sum, entry) => sum + entry.acceptedQuantity, 0);

    const outstanding = order.items.reduce((sum, item) => sum + item.quantity, 0) - totalReceived;
    const nextStatus: PurchaseStatus = outstanding <= 0 ? 'Received' : 'Partially Received';
    this.updatePurchaseOrderStatus(order.id, nextStatus);
    return savedReceipt;
  }

  getStockMovements(): StockMovement[] {
    const stored = localStorage.getItem(this.STOCK_MOVEMENTS_KEY);
    if (!stored) return [];
    try {
      return (JSON.parse(stored) as StockMovement[]) ?? [];
    } catch {
      return [];
    }
  }

  recordStockMovement(movement: Omit<StockMovement, 'id'>): StockMovement {
    const movements = this.getStockMovements();
    const newMovement: StockMovement = {
      id: Date.now(),
      ...movement,
    };
    movements.unshift(newMovement);
    localStorage.setItem(this.STOCK_MOVEMENTS_KEY, JSON.stringify(movements));
    return newMovement;
  }

  getInventorySummary(): {
    totalActiveProducts: number;
    totalStockQuantity: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    productsAwaitingApproval: number;
    recentlyReceivedProducts: number;
    expiringProducts: number;
    totalInventoryPurchaseValue: number;
  } {
    const products = this.productService.allProducts();
    const receipts = this.getGoodsReceipts();
    const totalStockQuantity = products.reduce((sum, product) => sum + product.stock, 0);
    const lowStockProducts = products.filter((product) => this.productService.getStockStatus(product.stock) === 'Low Stock').length;
    const outOfStockProducts = products.filter((product) => this.productService.getStockStatus(product.stock) === 'Out of Stock').length;
    const productsAwaitingApproval = products.filter((product) => !this.isApprovedProduct(product)).length;
    const recentlyReceivedProducts = receipts.filter((receipt) => {
      const ageMs = Date.now() - new Date(receipt.createdAt).getTime();
      return ageMs < 1000 * 60 * 60 * 24 * 14;
    }).length;
    const totalInventoryPurchaseValue = products.reduce((sum, product) => {
      const currentValue = product.stock * (product.purchasePrice ?? Math.max(product.price * 0.7, 50));
      return sum + currentValue;
    }, 0);

    return {
      totalActiveProducts: products.length,
      totalStockQuantity,
      lowStockProducts,
      outOfStockProducts,
      productsAwaitingApproval,
      recentlyReceivedProducts,
      expiringProducts: 0,
      totalInventoryPurchaseValue,
    };
  }

  getInventoryTable(): InventoryProductSummary[] {
    return this.productService.allProducts().map((product) => {
      const status = this.productService.getStockStatus(product.stock);
      const lastMovement = this.getStockMovements()
        .filter((movement) => movement.productId === product.id)
        .sort((a, b) => new Date(b.movementDate).getTime() - new Date(a.movementDate).getTime())[0];

      return {
        productId: product.id,
        name: product.name,
        sku: product.sku || `VEL-${String(product.id).padStart(4, '0')}`,
        category: product.category,
        supplier: product.supplierInfo || 'Supplier Network',
        unit: product.unit,
        availableQuantity: product.stock,
        reservedQuantity: 0,
        reorderLevel: product.stock <= 8 ? 10 : 12,
        purchaseCost: product.purchasePrice ?? Math.max(product.price * 0.7, 50),
        sellingPrice: product.price,
        stockStatus: status,
        lastStockMovement: lastMovement ? new Date(lastMovement.movementDate).toLocaleDateString('en-PK') : '—',
        approved: this.isApprovedProduct(product),
        image: product.image,
      };
    });
  }

  getRecentPurchaseActivity(): PurchaseOrder[] {
    return this.getPurchaseOrders().slice(0, 5);
  }

  buildSupplierOptions(): Array<{ value: number; label: string }> {
    return this.getSuppliers()
      .filter((supplier) => supplier.status === 'Active')
      .map((supplier) => ({ value: supplier.id, label: supplier.name }));
  }
}