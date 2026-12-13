import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartItem, CartService, OrderRecord } from '../services/cart.service';
import { I18nService } from '../services/i18n.service';
import { InvoicePdfService } from '../services/invoice-pdf.service';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Checkout {
  private readonly formBuilder = inject(FormBuilder);
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly invoicePdfService = inject(InvoicePdfService);
  private readonly router = inject(Router);
  readonly settings = inject(SettingsService);
  readonly i18n = inject(I18nService);

  readonly fallbackImage = 'assets/images/velji-mart-icon.svg';

  items: CartItem[] = this.cartService.readCart();
  placedOrder: OrderRecord | null = null;
  errorMessage = '';

  isSubmitting = signal<boolean>(false);
  pdfDownloading = signal<boolean>(false);

  readonly karachiAreas = [
    'Clifton (Blocks 1-9)',
    'DHA (Phases 1-8 & Extension)',
    'Gulshan-e-Iqbal',
    'PECHS & Tariq Road',
    'Saddar & Downtown',
    'North Nazimabad',
    'Gulistan-e-Jauhar',
    'Bahadurabad & Sharfabad',
    'Malir Cantt',
    'Korangi & Creek Vista',
    'Federal B Area',
    'Scheme 33 & Safoora',
    'Bahria Town Karachi',
  ];

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s()-]{7,20}$/)]],
    area: ['Clifton (Blocks 1-9)', [Validators.required]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(240)]],
    city: ['Karachi', [Validators.required, Validators.maxLength(80)]],
    notes: ['', Validators.maxLength(300)],
  });

  constructor() {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.form.patchValue({ name: currentUser.username, email: currentUser.email });
    }
  }

  formatPrice(value: number): string {
    return this.settings.formatPrice(value);
  }

  subtotal(): number {
    return this.cartService.subtotal();
  }

  deliveryCharge(): number {
    return this.cartService.deliveryCharge();
  }

  total(): number {
    return this.cartService.grandTotal();
  }

  refreshCart(): void {
    this.items = this.cartService.readCart();
  }

  changeQuantity(item: CartItem, delta: number): void {
    const result = delta > 0
      ? this.cartService.increase(item)
      : this.cartService.decrease(item);
    this.errorMessage = result.startsWith('Only ') ? result : '';
    this.refreshCart();
  }

  removeItem(item: CartItem): void {
    this.cartService.remove(item);
    this.refreshCart();
  }

  handleImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  placeOrder(): void {
    if (this.isSubmitting()) return;
    this.errorMessage = '';

    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errorMessage = 'Please provide complete and valid delivery details (Name, Phone & Karachi Address).';
      return;
    }

    this.refreshCart();
    if (!this.items.length) {
      this.errorMessage = 'Your basket is empty. Please add natural items before placing an order.';
      return;
    }

    for (const item of this.items) {
      const availableStock = this.cartService.getAvailableStock(item.productId, item.selectedWeight);
      if (availableStock <= 0) {
        this.errorMessage = `"${item.name}" is currently out of stock. Please remove it from your basket.`;
        return;
      }
      if (item.quantity > availableStock) {
        this.errorMessage = `Only ${availableStock} units available for "${item.name}". Please reduce quantity.`;
        return;
      }
    }

    this.isSubmitting.set(true);

    setTimeout(() => {
      const value = this.form.getRawValue();
      const order = this.cartService.placeOrder({
        customerId: value.email.trim().toLowerCase(),
        customerName: value.name.trim(),
        phone: value.phone.trim(),
        address: `${value.address.trim()}, ${value.area}`,
        city: value.city.trim(),
        notes: value.notes.trim(),
      });

      this.isSubmitting.set(false);

      if (!order) {
        this.errorMessage = 'We could not place your order. Please check item stock availability and try again.';
        this.refreshCart();
        return;
      }

      this.placedOrder = order;
      if (!this.authService.getCurrentUser() && typeof sessionStorage !== 'undefined') {
        try {
          const key = 'velji-guest-order-ids';
          const storedIds = sessionStorage.getItem(key);
          const parsedIds: unknown = storedIds ? JSON.parse(storedIds) : [];
          const previousIds = Array.isArray(parsedIds)
            ? parsedIds.filter((id): id is number => Number.isSafeInteger(id))
            : [];
          sessionStorage.setItem(key, JSON.stringify([...new Set([...previousIds, order.id])]));
        } catch {
          this.errorMessage = 'Order placed, but this tab could not save guest invoice access. Save your order ID before closing it.';
        }
      }
      this.items = [];
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 500);
  }

  downloadInvoice(): void {
    if (!this.placedOrder) return;
    this.pdfDownloading.set(true);
    const success = this.invoicePdfService.downloadOrderPdf(this.placedOrder);
    setTimeout(() => {
      this.pdfDownloading.set(false);
      if (!success) {
        alert('Could not generate PDF. Please try viewing the order details instead.');
      }
    }, 400);
  }

  viewOrderDetails(): void {
    if (this.placedOrder) {
      this.router.navigate(['/invoice'], { queryParams: { orderId: this.placedOrder.id } });
    }
  }

  trackOrder(): void {
    this.router.navigate(['/user']);
  }

  continueShopping(): void {
    this.router.navigate(['/shop']);
  }
}