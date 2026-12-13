import { Injectable, computed, inject, signal } from '@angular/core';
import { ProductService, StoreProduct } from './product.service';

export interface CartItem {
  productId: number;
  name: string;
  category: string;
  unit: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
  selectedWeight?: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'ReadyForPickup'
  | 'Assigned'
  | 'PickedUp'
  | 'OutForDelivery'
  | 'Delivered'
  | 'Failed'
  | 'Cancelled';

export interface OrderStatusEntry {
  status: OrderStatus;
  changedAt: string;
  note?: string;
}

export interface OrderRecord {
  id: number;
  customerId?: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'COD';
  paymentStatus: 'Pending' | 'Collected';
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  deliveryPartnerId?: string;
  statusHistory: OrderStatusEntry[];
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly CART_KEY = 'velji-cart';
  private readonly ORDER_KEY = 'velji-orders';
  private readonly productService = inject(ProductService);
  readonly cartItems = signal<CartItem[]>(this.readCart());
  readonly cartCount = computed(() => this.cartItems().reduce((total, item) => total + item.quantity, 0));

  readCart(): CartItem[] {
    const raw = localStorage.getItem(this.CART_KEY);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw) as CartItem[];
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item) => this.withLiveCatalogPrice(item));
    } catch {
      return [];
    }
  }

  private withLiveCatalogPrice(item: CartItem): CartItem {
    const liveProduct = this.productService.getProductById(item.productId);
    if (!liveProduct) return item;
    const variantObj = item.selectedWeight
      ? liveProduct.packageVariants?.find((entry) => entry.weight === item.selectedWeight)
      : undefined;
    const livePrice = variantObj?.price ?? liveProduct.price;
    if (livePrice === item.price) return item;
    return { ...item, price: livePrice };
  }

  syncCartPrices(): void {
    const current = this.readCart();
    if (current.length === 0) {
      this.cartItems.set([]);
      return;
    }
    this.writeCart(current);
  }

  private writeCart(items: CartItem[]): void {
    localStorage.setItem(this.CART_KEY, JSON.stringify(items));
    this.cartItems.set([...items]);
  }

  addToCart(
    product: StoreProduct,
    quantity = 1,
    variant?: { weight: string; price: number } | string
  ): string {
    const currentProduct = this.productService.getProductById(product.id) ?? product;
    const variantWeight = typeof variant === 'string' ? variant : variant?.weight;
    const variantObj = variantWeight
      ? currentProduct.packageVariants?.find((entry) => entry.weight === variantWeight)
      : undefined;
    if (variantWeight && !variantObj) {
      return 'Selected package is unavailable';
    }

    const current = this.readCart();
    const effectivePrice = variantObj?.price ?? currentProduct.price;
    const effectiveUnit = variantObj?.weight ?? currentProduct.unit;
    const availableStock = variantObj?.stock ?? currentProduct.stock;
    if (availableStock <= 0) {
      return 'Out of stock';
    }

    const existing = current.find(
      (item) => item.productId === currentProduct.id && item.selectedWeight === variantObj?.weight
    );
    const nextQty = existing ? existing.quantity + quantity : quantity;

    if (nextQty > availableStock) {
      return `Only ${availableStock} unit(s) available`;
    }

    if (existing) {
      existing.quantity = nextQty;
      existing.stock = availableStock;
      this.writeCart(current);
      return 'Updated cart';
    }

    current.push({
      productId: currentProduct.id,
      name: currentProduct.name,
      category: currentProduct.category,
      unit: effectiveUnit,
      price: effectivePrice,
      image: currentProduct.image,
      quantity,
      stock: availableStock,
      selectedWeight: variantObj ? variantObj.weight : undefined,
    });

    this.writeCart(current);
    return 'Added to cart';
  }

  getAvailableStock(productId: number, selectedWeight?: string): number {
    const product = this.productService.getProductById(productId);
    if (!product) return 0;
    if (selectedWeight) {
      return product.packageVariants?.find((variant) => variant.weight === selectedWeight)?.stock ?? 0;
    }
    return product.stock;
  }

  increase(product: number | CartItem, selectedWeight?: string): string {
    const productId = typeof product === 'number' ? product : product.productId;
    const weight = typeof product === 'number' ? selectedWeight : product.selectedWeight;
    const items = this.readCart();
    const item = items.find((entry) =>
      typeof product === 'number' && selectedWeight === undefined
        ? entry.productId === productId
        : entry.productId === productId && entry.selectedWeight === weight
    );
    if (!item) return 'Item not found';

    const availableStock = this.getAvailableStock(productId, weight);
    if (item.quantity >= availableStock) {
      return `Only ${availableStock} unit(s) available`;
    }

    item.quantity += 1;
    item.stock = availableStock;
    this.writeCart(items);
    return 'Updated quantity';
  }

  decrease(product: number | CartItem, selectedWeight?: string): string {
    const productId = typeof product === 'number' ? product : product.productId;
    const weight = typeof product === 'number' ? selectedWeight : product.selectedWeight;
    const items = this.readCart();
    const itemIndex = items.findIndex((entry) =>
      typeof product === 'number' && selectedWeight === undefined
        ? entry.productId === productId
        : entry.productId === productId && entry.selectedWeight === weight
    );
    if (itemIndex === -1) return 'Item not found';

    const item = items[itemIndex];
    item.quantity -= 1;

    if (item.quantity <= 0) {
      items.splice(itemIndex, 1);
    }

    this.writeCart(items);
    return 'Updated quantity';
  }

  remove(product: number | CartItem, selectedWeight?: string): void {
    const productId = typeof product === 'number' ? product : product.productId;
    const weight = typeof product === 'number' ? selectedWeight : product.selectedWeight;
    const removeAllForProduct = typeof product === 'number' && selectedWeight === undefined;
    const items = this.readCart().filter((entry) =>
      removeAllForProduct
        ? entry.productId !== productId
        : entry.productId !== productId || entry.selectedWeight !== weight
    );
    this.writeCart(items);
  }

  clear(): void {
    this.writeCart([]);
  }

  itemCount(): number {
    return this.cartCount();
  }

  subtotal(): number {
    return this.readCart().reduce((total, item) => total + item.price * item.quantity, 0);
  }

  deliveryCharge(): number {
    return this.subtotal() >= 2500 ? 0 : 250;
  }

  grandTotal(): number {
    return this.subtotal() + this.deliveryCharge();
  }

  private readonly INITIAL_ORDERS: OrderRecord[] = [
    {
      id: 9021,
      customerId: 'customer@veljimart.com',
      customerName: 'Zainab Qureshi',
      phone: '+92 321 4455667',
      address: 'House 42, Street 8, Block 4, Clifton',
      city: 'Karachi',
      notes: 'Deliver in afternoon, please call on arrival',
      items: [
        {
          productId: 42,
          name: 'Chia Seeds',
          category: 'Seeds',
          unit: '100 g pack',
          price: 240,
          quantity: 1,
          stock: 45,
          image: 'https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=800&q=80',
        },
        {
          productId: 62,
          name: 'Gond Katira (Tragacanth Gum)',
          category: 'Gond Katira and Traditional Ingredients',
          unit: '100 g pack',
          price: 240,
          quantity: 1,
          stock: 35,
          image: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=800&q=80',
        },
        {
          productId: 48,
          name: 'California Almonds (Badam)',
          category: 'Dry Fruits and Nuts',
          unit: '100 g pack',
          price: 320,
          quantity: 1,
          stock: 50,
          image: 'https://images.unsplash.com/photo-1508061252445-5350f37d6e4b?auto=format&fit=crop&w=800&q=80',
        },
      ],
      total: 1050,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      createdAt: '2026-10-18T08:30:00.000Z',
      updatedAt: '2026-10-18T10:00:00.000Z',
      status: 'Assigned',
      deliveryPartnerId: 'delivery@veljimart.com',
      statusHistory: [
        { status: 'Pending', changedAt: '2026-10-18T08:30:00.000Z' },
        { status: 'Confirmed', changedAt: '2026-10-18T08:45:00.000Z' },
        { status: 'Preparing', changedAt: '2026-10-18T09:10:00.000Z' },
        { status: 'ReadyForPickup', changedAt: '2026-10-18T09:40:00.000Z' },
        { status: 'Assigned', changedAt: '2026-10-18T10:00:00.000Z', note: 'Assigned to delivery partner' },
      ],
    },
    {
      id: 9022,
      customerId: 'brahamdagh@user.com',
      customerName: 'Brahamdagh',
      phone: '+92 300 9876543',
      address: 'Flat 302, Natural Residency, Block 13, Gulshan-e-Iqbal',
      city: 'Karachi',
      notes: 'Leave with security guard if not available',
      items: [
        {
          productId: 57,
          name: 'Pure Raw Honey (Beri / Sidr)',
          category: 'Natural Food Essentials',
          unit: '250 g jar',
          price: 450,
          quantity: 1,
          stock: 25,
          image: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=800&q=80',
        },
        {
          productId: 64,
          name: 'Tukhm-e-Balanga (Basil Seeds)',
          category: 'Seeds',
          unit: '100 g pack',
          price: 120,
          quantity: 2,
          stock: 65,
          image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
        },
      ],
      total: 940,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      createdAt: '2026-10-18T09:00:00.000Z',
      updatedAt: '2026-10-18T10:30:00.000Z',
      status: 'PickedUp',
      deliveryPartnerId: 'delivery@veljimart.com',
      statusHistory: [
        { status: 'Pending', changedAt: '2026-10-18T09:00:00.000Z' },
        { status: 'Confirmed', changedAt: '2026-10-18T09:15:00.000Z' },
        { status: 'Preparing', changedAt: '2026-10-18T09:30:00.000Z' },
        { status: 'ReadyForPickup', changedAt: '2026-10-18T10:00:00.000Z' },
        { status: 'Assigned', changedAt: '2026-10-18T10:15:00.000Z' },
        { status: 'PickedUp', changedAt: '2026-10-18T10:30:00.000Z', note: 'Rider picked up package from hub' },
      ],
    },
    {
      id: 9020,
      customerId: 'brahamdagh@user.com',
      customerName: 'Brahamdagh',
      phone: '+92 300 9876543',
      address: 'Flat 302, Natural Residency, Block 13, Gulshan-e-Iqbal',
      city: 'Karachi',
      items: [
        {
          productId: 51,
          name: 'Pistachios (Pista)',
          category: 'Dry Fruits and Nuts',
          unit: '50 g pack',
          price: 390,
          quantity: 1,
          stock: 30,
          image: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=800&q=80',
        },
        {
          productId: 54,
          name: 'Dried Figs (Anjeer)',
          category: 'Dry Fruits and Nuts',
          unit: '100 g pack',
          price: 340,
          quantity: 1,
          stock: 35,
          image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
        },
      ],
      total: 980,
      paymentMethod: 'COD',
      paymentStatus: 'Collected',
      createdAt: '2026-10-17T11:00:00.000Z',
      updatedAt: '2026-10-17T13:45:00.000Z',
      status: 'Delivered',
      deliveryPartnerId: 'delivery@veljimart.com',
      statusHistory: [
        { status: 'Pending', changedAt: '2026-10-17T11:00:00.000Z' },
        { status: 'Confirmed', changedAt: '2026-10-17T11:20:00.000Z' },
        { status: 'PickedUp', changedAt: '2026-10-17T12:00:00.000Z' },
        { status: 'OutForDelivery', changedAt: '2026-10-17T12:30:00.000Z' },
        { status: 'Delivered', changedAt: '2026-10-17T13:45:00.000Z', note: 'Delivered and COD collected' },
      ],
    },
    {
      id: 9023,
      customerId: 'tariq@gmail.com',
      customerName: 'Tariq Mehmood',
      phone: '+92 333 5551234',
      address: 'B-14 Phase 2, DHA',
      city: 'Karachi',
      items: [
        {
          productId: 63,
          name: 'Edible Gond (Dink / Babul Gond)',
          category: 'Gond Katira and Traditional Ingredients',
          unit: '100 g pack',
          price: 220,
          quantity: 2,
          stock: 40,
          image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
        },
      ],
      total: 690,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      createdAt: '2026-10-18T11:15:00.000Z',
      updatedAt: '2026-10-18T11:15:00.000Z',
      status: 'Pending',
      statusHistory: [
        { status: 'Pending', changedAt: '2026-10-18T11:15:00.000Z' },
      ],
    },
  ];

  getOrderHistory(): OrderRecord[] {
    const raw = localStorage.getItem(this.ORDER_KEY);
    if (!raw) {
      localStorage.setItem(this.ORDER_KEY, JSON.stringify(this.INITIAL_ORDERS));
      return [...this.INITIAL_ORDERS];
    }

    try {
      const parsed = JSON.parse(raw) as OrderRecord[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(this.ORDER_KEY, JSON.stringify(this.INITIAL_ORDERS));
        return [...this.INITIAL_ORDERS];
      }
      return parsed;
    } catch {
      localStorage.setItem(this.ORDER_KEY, JSON.stringify(this.INITIAL_ORDERS));
      return [...this.INITIAL_ORDERS];
    }
  }

  updateOrderStatus(orderId: number, status: OrderStatus, note?: string): boolean {
    const orders = this.getOrderHistory();
    const order = orders.find((entry) => entry.id === orderId);
    if (!order || !this.canTransition(order.status, status)) return false;

    const changedAt = new Date().toISOString();
    order.status = status;
    order.updatedAt = changedAt;
    order.statusHistory.push({ status, changedAt, note });
    localStorage.setItem(this.ORDER_KEY, JSON.stringify(orders));
    return true;
  }

  assignDeliveryPartner(orderId: number, deliveryPartnerId: string): boolean {
    const partnerId = deliveryPartnerId.trim();
    const orders = this.getOrderHistory();
    const order = orders.find((entry) => entry.id === orderId);
    if (!order || !partnerId || !this.canTransition(order.status, 'Assigned')) return false;

    const changedAt = new Date().toISOString();
    order.deliveryPartnerId = partnerId;
    order.status = 'Assigned';
    order.updatedAt = changedAt;
    order.statusHistory.push({ status: 'Assigned', changedAt, note: 'Delivery partner assigned' });
    localStorage.setItem(this.ORDER_KEY, JSON.stringify(orders));
    return true;
  }

  collectCod(orderId: number): boolean {
    const orders = this.getOrderHistory();
    const order = orders.find((entry) => entry.id === orderId);
    if (!order || order.paymentStatus === 'Collected' || order.status !== 'Delivered') return false;

    order.paymentStatus = 'Collected';
    order.updatedAt = new Date().toISOString();
    localStorage.setItem(this.ORDER_KEY, JSON.stringify(orders));
    return true;
  }

  placeOrder(payload: {
    customerId?: string;
    customerName: string;
    phone: string;
    address: string;
    city: string;
    notes?: string;
  }): OrderRecord | null {
    const items = this.readCart();
    if (!items.length) {
      return null;
    }

    const total = this.grandTotal();
    const orderItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      selectedWeight: item.selectedWeight,
    }));
    const stockUpdated = this.productService.reduceStockForOrder(orderItems);
    if (!stockUpdated) {
      return null;
    }

    const orders = this.getOrderHistory();
    const createdAt = new Date().toISOString();
    const order: OrderRecord = {
      id: Date.now(),
      customerId: payload.customerId,
      customerName: payload.customerName,
      phone: payload.phone,
      address: payload.address,
      city: payload.city,
      notes: payload.notes,
      items: items.map((item) => ({ ...item })),
      total,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      createdAt,
      updatedAt: createdAt,
      status: 'Pending',
      statusHistory: [{ status: 'Pending', changedAt: createdAt }],
    };

    orders.unshift(order);
    localStorage.setItem(this.ORDER_KEY, JSON.stringify(orders));
    this.clear();
    return order;
  }

  cancelOrder(orderId: number): boolean {
    const orders = this.getOrderHistory();
    const idx = orders.findIndex((order) => order.id === orderId);
    if (idx === -1) return false;

    const order = orders[idx];
    if (order.status === 'Delivered' || order.status === 'Cancelled' || order.status === 'OutForDelivery') {
      return false;
    }

    this.productService.restoreStockForOrder(
      order.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        selectedWeight: item.selectedWeight,
      }))
    );

    const changedAt = new Date().toISOString();
    order.status = 'Cancelled';
    order.updatedAt = changedAt;
    order.statusHistory.push({ status: 'Cancelled', changedAt, note: 'Cancelled by customer' });
    localStorage.setItem(this.ORDER_KEY, JSON.stringify(orders));
    return true;
  }

  getOrderById(orderId: number): OrderRecord | undefined {
    return this.getOrderHistory().find((order) => order.id === orderId);
  }

  getOrdersByCustomer(customerId: string): OrderRecord[] {
    const norm = (customerId || '').trim().toLowerCase();
    return this.getOrderHistory().filter(
      (order) =>
        (order.customerId && order.customerId.trim().toLowerCase() === norm) ||
        order.customerName.toLowerCase() === norm
    );
  }

  private canTransition(current: OrderStatus, next: OrderStatus): boolean {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      Pending: ['Confirmed', 'Cancelled'],
      Confirmed: ['Preparing', 'Cancelled'],
      Preparing: ['ReadyForPickup', 'Cancelled'],
      ReadyForPickup: ['Assigned', 'Cancelled'],
      Assigned: ['PickedUp', 'Cancelled'],
      PickedUp: ['OutForDelivery'],
      OutForDelivery: ['Delivered', 'Failed'],
      Delivered: [],
      Failed: ['Assigned', 'Cancelled'],
      Cancelled: [],
    };
    return transitions[current].includes(next);
  }
}
