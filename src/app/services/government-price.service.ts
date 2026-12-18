import { Injectable, signal } from '@angular/core';

export type PricingType = 'controlled' | 'market' | 'unverified';

export interface PriceHistoryEntry {
  pricingType: PricingType;
  governmentPrice: number | null;
  sellingPrice: number | null;
  effectiveDate: string | null;
  reference: string;
  changedAt: string;
}

export interface GovernmentPriceProduct {
  id: string;
  name: string;
  category: string;
  brand: string;
  unit: string;
  pricingType: PricingType;
  governmentPrice: number | null;
  sellingPrice: number | null;
  effectiveDate: string | null;
  reference: string;
  stock: number | null;
  active: boolean;
  documentName: string | null;
  documentDataUrl: string | null;
  history: PriceHistoryEntry[];
}

export interface GovernmentPriceProductInput
  extends Omit<GovernmentPriceProduct, 'id' | 'history'> {
  id?: string;
}

export interface GovernmentPriceCartLine {
  productId: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  pricingType: PricingType;
  effectiveDate: string | null;
  reference: string;
}

export interface GovernmentPriceOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  createdAt: string;
  total: number;
  items: GovernmentPriceCartLine[];
}

const CATALOG_KEY = 'veljimart-government-price-catalog-v1';
const CART_KEY = 'veljimart-government-price-cart-v1';
const ORDERS_KEY = 'veljimart-government-price-orders-v1';

const ESSENTIALS: Array<{ name: string; category: string; unit: string }> = [
  { name: 'Wheat Flour (Atta)', category: 'Flour / Atta', unit: 'kg' },
  { name: 'Fine Atta', category: 'Flour / Atta', unit: 'kg' },
  { name: 'White Sugar', category: 'Sugar', unit: 'kg' },
  { name: 'Basmati Rice', category: 'Rice', unit: 'kg' },
  { name: 'IRRI Rice', category: 'Rice', unit: 'kg' },
  { name: 'Chana Daal', category: 'Pulses / Daal', unit: 'kg' },
  { name: 'Masoor Daal', category: 'Pulses / Daal', unit: 'kg' },
  { name: 'Cooking Oil', category: 'Cooking Oil', unit: 'litre' },
  { name: 'Banaspati Ghee', category: 'Ghee', unit: 'kg' },
  { name: 'Fresh Milk', category: 'Milk', unit: 'litre' },
  { name: 'Chicken Meat', category: 'Chicken', unit: 'kg' },
  { name: 'Beef', category: 'Beef', unit: 'kg' },
  { name: 'Mutton', category: 'Mutton', unit: 'kg' },
  { name: 'Farm Eggs', category: 'Eggs', unit: 'dozen' },
  { name: 'Potatoes', category: 'Vegetables', unit: 'kg' },
  { name: 'Onions', category: 'Vegetables', unit: 'kg' },
  { name: 'Tomatoes', category: 'Vegetables', unit: 'kg' },
  { name: 'Bananas', category: 'Fruits', unit: 'dozen' },
  { name: 'Red Chillies', category: 'Spices', unit: '100 g' },
  { name: 'Bread', category: 'Bakery Items', unit: 'loaf' },
  { name: 'Tea', category: 'Tea', unit: '250 g' },
  { name: 'Iodized Salt', category: 'Salt', unit: 'kg' },
  { name: 'Lentils (Moong)', category: 'Other Essential Commodities', unit: 'kg' },
];

const REMOVED_CATEGORIES = new Set(['Household Essentials']);
const REMOVED_PRODUCTS = new Set(['Dishwashing Bar']);

function readStorage<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch (error) {
    console.error(`Unable to read VeljiMart data from local storage (${key}).`, error);
    return fallback;
  }
}

function defaultCatalog(): GovernmentPriceProduct[] {
  return ESSENTIALS.map((item, index) => ({
    ...item,
    id: `essential-${index + 1}`,
    brand: '',
    pricingType: 'unverified',
    governmentPrice: null,
    sellingPrice: null,
    effectiveDate: null,
    reference: '',
    stock: null,
    active: true,
    documentName: null,
    documentDataUrl: null,
    history: [],
  }));
}

function readCatalog(): GovernmentPriceProduct[] {
  const saved = readStorage(CATALOG_KEY, defaultCatalog());
  if (!Array.isArray(saved)) {
    return defaultCatalog();
  }

  const products = saved.filter(
    (product) =>
      !REMOVED_CATEGORIES.has(product.category) &&
      !REMOVED_PRODUCTS.has(product.name)
  );
  if (products.length !== saved.length && typeof localStorage !== 'undefined') {
    localStorage.setItem(CATALOG_KEY, JSON.stringify(products));
  }
  return products;
}

@Injectable({ providedIn: 'root' })
export class GovernmentPriceService {
  readonly products = signal<GovernmentPriceProduct[]>(readCatalog());
  readonly cart = signal<GovernmentPriceCartLine[]>(readStorage(CART_KEY, []));

  private persistCatalog(): void {
    localStorage.setItem(CATALOG_KEY, JSON.stringify(this.products()));
  }

  private persistCart(): void {
    localStorage.setItem(CART_KEY, JSON.stringify(this.cart()));
  }

  saveProduct(input: GovernmentPriceProductInput): GovernmentPriceProduct {
    const name = input.name.trim();
    const category = input.category.trim();
    const unit = input.unit.trim();
    if (!name || !category || !unit) {
      throw new Error('Product name, category, and unit are required.');
    }
    if (REMOVED_CATEGORIES.has(category) || REMOVED_PRODUCTS.has(name)) {
      throw new Error('This category or product is no longer available.');
    }
    if (
      input.stock !== null &&
      (!Number.isInteger(input.stock) || input.stock < 0)
    ) {
      throw new Error('Stock must be a non-negative whole number.');
    }
    if (input.pricingType === 'controlled') {
      if (
        !this.isPositivePrice(input.governmentPrice) ||
        !input.reference.trim() ||
        !this.isValidDate(input.effectiveDate)
      ) {
        throw new Error('A controlled price requires a notified price, reference, and effective date.');
      }
      if (!this.isPositivePrice(input.sellingPrice) || input.sellingPrice > input.governmentPrice) {
        throw new Error('Selling price must be positive and no higher than the government-notified price.');
      }
    }
    if (input.pricingType === 'market' && !this.isPositivePrice(input.sellingPrice)) {
      throw new Error('Enter a positive admin-defined market price.');
    }

    const existingIndex = input.id
      ? this.products().findIndex((product) => product.id === input.id)
      : -1;
    const existing = existingIndex >= 0 ? this.products()[existingIndex] : undefined;
    const next: GovernmentPriceProduct = {
      ...input,
      id: existing?.id ?? `vm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      category,
      unit,
      brand: input.brand.trim(),
      governmentPrice: input.pricingType === 'controlled' ? input.governmentPrice : null,
      sellingPrice: input.pricingType === 'unverified' ? null : input.sellingPrice,
      effectiveDate: input.pricingType === 'controlled' ? input.effectiveDate : null,
      reference: input.pricingType === 'controlled' ? input.reference.trim() : '',
      history: existing ? [...existing.history] : [],
    };

    if (existing && this.priceChanged(existing, next)) {
      next.history.unshift({
        pricingType: existing.pricingType,
        governmentPrice: existing.governmentPrice,
        sellingPrice: existing.sellingPrice,
        effectiveDate: existing.effectiveDate,
        reference: existing.reference,
        changedAt: new Date().toISOString(),
      });
    }

    const products = [...this.products()];
    if (existingIndex >= 0) products[existingIndex] = next;
    else products.unshift(next);
    this.products.set(products);
    this.persistCatalog();
    return next;
  }

  toggleActive(id: string): void {
    this.products.update((products) =>
      products.map((product) =>
        product.id === id ? { ...product, active: !product.active } : product
      )
    );
    this.persistCatalog();
  }

  addToCart(product: GovernmentPriceProduct, quantity: number): void {
    const current = this.products().find((item) => item.id === product.id);
    if (!current?.active || current.sellingPrice === null || current.stock === null) {
      throw new Error('This item is not currently available to order.');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || current.stock < quantity) {
      throw new Error('Requested quantity is not available in stock.');
    }
    const items = [...this.cart()];
    const existing = items.find((item) => item.productId === current.id);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (current.stock < nextQuantity) throw new Error('Requested quantity exceeds available stock.');
    const line: GovernmentPriceCartLine = {
      productId: current.id,
      name: current.name,
      category: current.category,
      unit: current.unit,
      quantity: nextQuantity,
      unitPrice: current.sellingPrice,
      pricingType: current.pricingType,
      effectiveDate: current.effectiveDate,
      reference: current.reference,
    };
    if (existing) items[items.indexOf(existing)] = line;
    else items.push(line);
    this.cart.set(items);
    this.persistCart();
  }

  setCartQuantity(productId: string, quantity: number): void {
    if (!Number.isInteger(quantity)) {
      throw new Error('Quantity must be a whole number.');
    }
    if (quantity < 1) {
      this.removeFromCart(productId);
      return;
    }
    const current = this.products().find((item) => item.id === productId);
    if (!current || current.stock === null || current.stock < quantity) {
      throw new Error('Requested quantity exceeds available stock.');
    }
    this.cart.update((items) =>
      items.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
    this.persistCart();
  }

  removeFromCart(productId: string): void {
    this.cart.update((items) => items.filter((item) => item.productId !== productId));
    this.persistCart();
  }

  placeOrder(customerName: string, phone: string, address: string): GovernmentPriceOrder {
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      throw new Error('Enter your name, phone number, and delivery address.');
    }
    const items = this.cart();
    if (items.length === 0) throw new Error('Your cart is empty.');
    for (const line of items) {
      const current = this.products().find((item) => item.id === line.productId);
      if (
        !current?.active ||
        current.sellingPrice !== line.unitPrice ||
        current.stock === null ||
        current.stock < line.quantity
      ) {
        throw new Error(`${line.name} has changed price or availability. Please review your cart.`);
      }
    }
    const order: GovernmentPriceOrder = {
      id: `VM-${Date.now().toString(36).toUpperCase()}`,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      createdAt: new Date().toISOString(),
      total: items.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
      items: [...items],
    };
    const orders = readStorage<GovernmentPriceOrder[]>(ORDERS_KEY, []);
    localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
    this.products.update((products) =>
      products.map((product) => {
        const ordered = items.find((item) => item.productId === product.id);
        return ordered && product.stock !== null
          ? { ...product, stock: product.stock - ordered.quantity }
          : product;
      })
    );
    this.persistCatalog();
    this.cart.set([]);
    this.persistCart();
    return order;
  }

  private isPositivePrice(value: number | null): value is number {
    return value !== null && Number.isFinite(value) && value > 0;
  }

  private isValidDate(value: string | null): value is string {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  private priceChanged(
    previous: GovernmentPriceProduct,
    next: GovernmentPriceProduct
  ): boolean {
    return (
      previous.pricingType !== next.pricingType ||
      previous.governmentPrice !== next.governmentPrice ||
      previous.sellingPrice !== next.sellingPrice ||
      previous.effectiveDate !== next.effectiveDate ||
      previous.reference !== next.reference
    );
  }
}
