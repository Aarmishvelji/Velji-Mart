import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  GovernmentPriceProduct,
  GovernmentPriceProductInput,
  GovernmentPriceService,
  PricingType,
} from '../services/government-price.service';

const CATEGORIES = [
  'Flour / Atta',
  'Sugar',
  'Rice',
  'Pulses / Daal',
  'Cooking Oil',
  'Ghee',
  'Milk',
  'Chicken',
  'Beef',
  'Mutton',
  'Eggs',
  'Vegetables',
  'Fruits',
  'Spices',
  'Bakery Items',
  'Tea',
  'Salt',
  'Household Essentials',
  'Other Essential Commodities',
];

@Component({
  selector: 'app-government-prices',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './government-prices.html',
  styleUrl: './government-prices.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovernmentPrices {
  readonly catalog = inject(GovernmentPriceService);
  private readonly route = inject(ActivatedRoute);
  readonly categories = CATEGORIES;
  readonly isAdmin = this.route.snapshot.data['adminMode'] === true;
  readonly search = signal('');
  readonly categoryFilter = signal('All');
  readonly pricingFilter = signal('All');
  readonly editorOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly historyProductId = signal<string | null>(null);
  readonly message = signal('');
  readonly error = signal('');
  readonly quantityById = signal<Record<string, number>>({});
  readonly customerName = signal('');
  readonly phone = signal('');
  readonly address = signal('');

  form: GovernmentPriceProductInput = this.emptyForm();
  readonly products = computed(() => {
    const search = this.search().trim().toLowerCase();
    return this.catalog.products().filter((product) => {
      const matchesSearch =
        !search ||
        `${product.name} ${product.brand} ${product.category} ${product.reference}`
          .toLowerCase()
          .includes(search);
      const matchesCategory =
        this.categoryFilter() === 'All' || product.category === this.categoryFilter();
      const matchesPricing =
        this.pricingFilter() === 'All' ||
        (this.pricingFilter() === 'controlled' && product.pricingType === 'controlled') ||
        (this.pricingFilter() === 'market' && product.pricingType === 'market') ||
        (this.pricingFilter() === 'unverified' && product.pricingType === 'unverified');
      return matchesSearch && matchesCategory && matchesPricing && (this.isAdmin || product.active);
    });
  });
  readonly cartTotal = computed(() =>
    this.catalog.cart().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );

  openNewProduct(): void {
    this.form = this.emptyForm();
    this.editingId.set(null);
    this.error.set('');
    this.editorOpen.set(true);
  }

  editProduct(product: GovernmentPriceProduct): void {
    this.form = {
      id: product.id,
      name: product.name,
      category: product.category,
      brand: product.brand,
      unit: product.unit,
      pricingType: product.pricingType,
      governmentPrice: product.governmentPrice,
      sellingPrice: product.sellingPrice,
      effectiveDate: product.effectiveDate,
      reference: product.reference,
      stock: product.stock,
      active: product.active,
      documentName: product.documentName,
      documentDataUrl: product.documentDataUrl,
    };
    this.editingId.set(product.id);
    this.error.set('');
    this.editorOpen.set(true);
  }

  saveProduct(): void {
    this.error.set('');
    try {
      this.catalog.saveProduct(this.form);
      this.editorOpen.set(false);
      this.message.set('Product record saved.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to save product.');
    }
  }

  onPricingTypeChange(type: PricingType): void {
    this.form = {
      ...this.form,
      pricingType: type,
      governmentPrice: type === 'controlled' ? this.form.governmentPrice : null,
      sellingPrice: type === 'unverified' ? null : this.form.sellingPrice,
      effectiveDate: type === 'controlled' ? this.form.effectiveDate : null,
      reference: type === 'controlled' ? this.form.reference : '',
    };
  }

  onDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.error.set('Notification documents must be 2 MB or smaller.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.form = {
        ...this.form,
        documentName: file.name,
        documentDataUrl: typeof reader.result === 'string' ? reader.result : null,
      };
      this.error.set('');
    };
    reader.onerror = () => this.error.set('The notification document could not be read.');
    reader.readAsDataURL(file);
  }

  addToCart(product: GovernmentPriceProduct): void {
    this.error.set('');
    this.message.set('');
    try {
      this.catalog.addToCart(product, this.quantityById()[product.id] ?? 1);
      this.message.set(`${product.name} added to your cart.`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to add this item.');
    }
  }

  placeOrder(): void {
    this.error.set('');
    this.message.set('');
    try {
      const order = this.catalog.placeOrder(
        this.customerName(),
        this.phone(),
        this.address()
      );
      this.message.set(`Order ${order.id} placed. Total: ${this.formatPrice(order.total)}.`);
      this.customerName.set('');
      this.phone.set('');
      this.address.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to place order.');
    }
  }

  setQuantity(id: string, quantity: number): void {
    this.quantityById.update((values) => ({ ...values, [id]: Math.max(1, quantity || 1) }));
  }

  updateCartQuantity(id: string, quantity: number): void {
    this.error.set('');
    try {
      this.catalog.setCartQuantity(id, Number(quantity));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to update quantity.');
    }
  }

  removeFromCart(id: string): void {
    this.catalog.removeFromCart(id);
  }

  toggleActive(id: string): void {
    this.catalog.toggleActive(id);
  }

  getQuantity(id: string): number {
    return this.quantityById()[id] ?? 1;
  }

  toggleHistory(id: string): void {
    this.historyProductId.set(this.historyProductId() === id ? null : id);
  }

  formatPrice(price: number | null): string {
    return price === null ? '—' : `Rs. ${price.toLocaleString('en-PK')}`;
  }

  priceLabel(product: GovernmentPriceProduct): string {
    if (product.pricingType === 'controlled') return 'Government Notified Price';
    if (product.pricingType === 'market') return 'Market Price';
    return 'Price Not Available / Requires Verification';
  }

  priceBadgeClass(type: PricingType): string {
    return type === 'controlled' ? 'controlled' : type === 'market' ? 'market' : 'unverified';
  }

  trackProduct(_index: number, product: GovernmentPriceProduct): string {
    return product.id;
  }

  private emptyForm(): GovernmentPriceProductInput {
    return {
      name: '',
      category: CATEGORIES[0],
      brand: '',
      unit: 'kg',
      pricingType: 'unverified',
      governmentPrice: null,
      sellingPrice: null,
      effectiveDate: null,
      reference: '',
      stock: null,
      active: true,
      documentName: null,
      documentDataUrl: null,
    };
  }
}
