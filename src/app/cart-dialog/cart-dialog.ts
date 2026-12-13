import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductPackageVariant, StoreProduct } from '../services/product.service';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-cart-dialog',
  imports: [CommonModule, FormsModule],
  templateUrl: './cart-dialog.html',
  styleUrl: './cart-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartDialog {
  readonly settings = inject(SettingsService);

  readonly product = input<StoreProduct | null>(null);
  readonly isOpen = input<boolean>(false);

  readonly closeDialog = output<void>();
  readonly confirmAdd = output<{
    product: StoreProduct;
    quantity: number;
    variant?: ProductPackageVariant;
  }>();

  readonly selectedQuantity = signal<number>(1);
  readonly selectedVariantIndex = signal<number>(0);

  readonly activeVariant = computed(() => {
    const p = this.product();
    if (!p || !p.packageVariants || p.packageVariants.length === 0) {
      return undefined;
    }
    const idx = this.selectedVariantIndex();
    return p.packageVariants[idx] ?? p.packageVariants[0];
  });

  readonly unitPrice = computed(() => {
    const v = this.activeVariant();
    if (v) return v.price;
    return this.product()?.price ?? 0;
  });

  readonly availableStock = computed(() => {
    const v = this.activeVariant();
    if (v) return v.stock;
    return this.product()?.stock ?? 0;
  });

  readonly subtotal = computed(() => {
    return this.unitPrice() * this.selectedQuantity();
  });

  selectVariant(index: number): void {
    this.selectedVariantIndex.set(index);
    const stock = this.availableStock();
    this.selectedQuantity.set(stock > 0 ? Math.min(this.selectedQuantity(), stock) : 1);
  }

  increment(): void {
    const current = this.selectedQuantity();
    const max = this.availableStock();
    if (current < max) {
      this.selectedQuantity.set(current + 1);
    }
  }

  decrement(): void {
    const current = this.selectedQuantity();
    if (current > 1) {
      this.selectedQuantity.set(current - 1);
    }
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target && target.src !== 'assets/images/velji-mart-icon.svg') {
      target.src = 'assets/images/velji-mart-icon.svg';
    }
  }

  onCancel(): void {
    this.selectedQuantity.set(1);
    this.selectedVariantIndex.set(0);
    this.closeDialog.emit();
  }

  onConfirm(): void {
    const p = this.product();
    if (!p || this.availableStock() <= 0) return;

    this.confirmAdd.emit({
      product: p,
      quantity: this.selectedQuantity(),
      variant: this.activeVariant(),
    });

    this.selectedQuantity.set(1);
    this.selectedVariantIndex.set(0);
  }
}
