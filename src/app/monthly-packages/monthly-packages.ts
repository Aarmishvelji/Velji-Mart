import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { ProductService, StoreProduct } from '../services/product.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';

export interface MonthlyPackageItem {
  product: StoreProduct;
  quantity: number;
  selectedWeight: string;
  unitPrice: number;
}

@Component({
  selector: 'app-monthly-packages',
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './monthly-packages.html',
  styleUrl: './monthly-packages.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonthlyPackages implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  readonly settings = inject(SettingsService);
  private readonly router = inject(Router);

  readonly standardSizes = [1, 2, 3, 4, 5, 6, 7];
  readonly householdSize = signal<number>(4);
  readonly isCustomSize = signal<boolean>(false);
  readonly customInput = signal<number>(8);

  readonly packageType = signal<'essential' | 'wellness' | 'full-family'>('essential');
  readonly packageItems = signal<MonthlyPackageItem[]>([]);

  // Product selector to add more products to package
  readonly showAddProductModal = signal<boolean>(false);
  readonly addProductSearch = signal<string>('');

  readonly packageTotal = computed(() => {
    return this.packageItems().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  });

  readonly packageItemCount = computed(() => {
    return this.packageItems().reduce((sum, item) => sum + item.quantity, 0);
  });

  readonly availableProductsToAdd = computed(() => {
    const q = this.addProductSearch().toLowerCase().trim();
    const existingIds = this.packageItems().map((i) => i.product.id);
    return this.productService
      .allProducts()
      .filter((p) => p.stock > 0 && !existingIds.includes(p.id))
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      .slice(0, 12);
  });

  ngOnInit(): void {
    this.buildPackage(this.householdSize(), this.packageType());
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  getCartCount(): number {
    return this.cartService.itemCount();
  }

  setHousehold(size: number): void {
    this.isCustomSize.set(false);
    this.householdSize.set(size);
    this.buildPackage(size, this.packageType());
  }

  applyCustomSize(): void {
    const val = Math.max(1, Math.min(25, Number(this.customInput()) || 4));
    this.isCustomSize.set(true);
    this.householdSize.set(val);
    this.buildPackage(val, this.packageType());
  }

  setPackageType(type: 'essential' | 'wellness' | 'full-family'): void {
    this.packageType.set(type);
    this.buildPackage(this.householdSize(), type);
  }

  private buildPackage(size: number, type: 'essential' | 'wellness' | 'full-family'): void {
    const all = this.productService.allProducts();
    const items: MonthlyPackageItem[] = [];

    // Base multiplier scaling: 1 person baseline, smoothly scaling with household size
    const factor = Math.max(1, size);

    // 1. Chakki Atta (Whole Wheat Gandum) - approx 4-5 kg per person per month
    const atta = all.find((p) => p.id === 132) || all.find((p) => p.category.includes('Atta'));
    if (atta) {
      items.push({
        product: atta,
        quantity: Math.min(atta.stock, Math.max(1, Math.round(factor * 1.5))),
        selectedWeight: '2 kg Pack',
        unitPrice: atta.price,
      });
    }

    // 2. Basmati / Brown Rice - approx 2-3 kg per person
    const rice = all.find((p) => p.name.toLowerCase().includes('rice')) || all.find((p) => p.id === 25);
    if (rice) {
      items.push({
        product: rice,
        quantity: Math.min(rice.stock, Math.max(1, Math.round(factor * 1))),
        selectedWeight: rice.unit,
        unitPrice: rice.price,
      });
    }

    // 3. Daal / Pulses (Red Lentils / Moong) - approx 1-2 packs per person
    const dal1 = all.find((p) => p.name.toLowerCase().includes('masoor')) || all.find((p) => p.id === 21);
    if (dal1) {
      items.push({
        product: dal1,
        quantity: Math.min(dal1.stock, Math.max(1, Math.round(factor * 0.8))),
        selectedWeight: dal1.unit,
        unitPrice: dal1.price,
      });
    }

    const dal2 = all.find((p) => p.name.toLowerCase().includes('chana')) || all.find((p) => p.id === 19);
    if (dal2) {
      items.push({
        product: dal2,
        quantity: Math.min(dal2.stock, Math.max(1, Math.round(factor * 0.7))),
        selectedWeight: dal2.unit,
        unitPrice: dal2.price,
      });
    }

    // 4. Natural Sweetener: Desi Gur or Shakkar
    const sweet = all.find((p) => p.id === 144) || all.find((p) => p.name.toLowerCase().includes('gur'));
    if (sweet) {
      items.push({
        product: sweet,
        quantity: Math.min(sweet.stock, Math.max(1, Math.round(factor * 0.5))),
        selectedWeight: sweet.unit,
        unitPrice: sweet.price,
      });
    }

    // 5. Suji (Semolina) for weekly breakfasts/desserts
    const suji = all.find((p) => p.id === 133);
    if (suji) {
      items.push({
        product: suji,
        quantity: Math.min(suji.stock, Math.max(1, Math.round(factor * 0.4))),
        selectedWeight: suji.unit,
        unitPrice: suji.price,
      });
    }

    // 6. Essential Pure Spices: Haldi Powder & Sabut Zeera
    const haldi = all.find((p) => p.id === 167);
    if (haldi) {
      items.push({
        product: haldi,
        quantity: Math.min(haldi.stock, Math.max(1, Math.round(factor * 0.25))),
        selectedWeight: haldi.unit,
        unitPrice: haldi.price,
      });
    }

    const zeera = all.find((p) => p.id === 148);
    if (zeera) {
      items.push({
        product: zeera,
        quantity: Math.min(zeera.stock, Math.max(1, Math.round(factor * 0.25))),
        selectedWeight: zeera.unit,
        unitPrice: zeera.price,
      });
    }

    // 7. Desi Daal Masala for family lentil cooking
    const daalMasala = all.find((p) => p.id === 186);
    if (daalMasala) {
      items.push({
        product: daalMasala,
        quantity: Math.min(daalMasala.stock, Math.max(1, Math.round(factor * 0.25))),
        selectedWeight: daalMasala.unit,
        unitPrice: daalMasala.price,
      });
    }

    // For Wellness or Full Family packages, add Seeds, Desi Ghee, and Dry Fruits
    if (type === 'wellness' || type === 'full-family') {
      const desiGhee = all.find((p) => p.id === 31 || p.name.toLowerCase().includes('ghee'));
      if (desiGhee) {
        items.push({
          product: desiGhee,
          quantity: Math.min(desiGhee.stock, Math.max(1, Math.round(factor * 0.4))),
          selectedWeight: desiGhee.unit,
          unitPrice: desiGhee.price,
        });
      }

      const chia = all.find((p) => p.id === 42 || p.name.toLowerCase().includes('chia'));
      if (chia) {
        items.push({
          product: chia,
          quantity: Math.min(chia.stock, Math.max(1, Math.round(factor * 0.3))),
          selectedWeight: chia.unit,
          unitPrice: chia.price,
        });
      }

      const almonds = all.find((p) => p.id === 48 || p.name.toLowerCase().includes('almond'));
      if (almonds) {
        items.push({
          product: almonds,
          quantity: Math.min(almonds.stock, Math.max(1, Math.round(factor * 0.3))),
          selectedWeight: almonds.unit,
          unitPrice: almonds.price,
        });
      }
    }

    // Full Family package also includes Gond Katira and Coconut
    if (type === 'full-family') {
      const gond = all.find((p) => p.id === 62 || p.name.toLowerCase().includes('katira'));
      if (gond) {
        items.push({
          product: gond,
          quantity: Math.min(gond.stock, Math.max(1, Math.round(factor * 0.25))),
          selectedWeight: gond.unit,
          unitPrice: gond.price,
        });
      }

      const coconut = all.find((p) => p.id === 145);
      if (coconut) {
        items.push({
          product: coconut,
          quantity: Math.min(coconut.stock, Math.max(1, Math.round(factor * 0.5))),
          selectedWeight: coconut.unit,
          unitPrice: coconut.price,
        });
      }

      const garamMasala = all.find((p) => p.id === 172);
      if (garamMasala) {
        items.push({
          product: garamMasala,
          quantity: Math.min(garamMasala.stock, 1),
          selectedWeight: garamMasala.unit,
          unitPrice: garamMasala.price,
        });
      }
    }

    this.packageItems.set(items);
  }

  adjustQuantity(productId: number, delta: number): void {
    const list = [...this.packageItems()];
    const item = list.find((i) => i.product.id === productId);
    if (!item) return;

    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
      this.removeItem(productId);
      return;
    }
    if (nextQty <= item.product.stock) {
      item.quantity = nextQty;
      this.packageItems.set(list);
    } else {
      alert(`Only ${item.product.stock} units available in stock for ${item.product.name}.`);
    }
  }

  removeItem(productId: number): void {
    this.packageItems.update((items) => items.filter((i) => i.product.id !== productId));
  }

  openAddProductModal(): void {
    this.addProductSearch.set('');
    this.showAddProductModal.set(true);
  }

  closeAddProductModal(): void {
    this.showAddProductModal.set(false);
  }

  addProductToPackage(product: StoreProduct): void {
    const current = [...this.packageItems()];
    current.push({
      product,
      quantity: 1,
      selectedWeight: product.unit,
      unitPrice: product.price,
    });
    this.packageItems.set(current);
    this.closeAddProductModal();
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target && target.src !== 'assets/images/velji-mart-icon.svg') {
      target.src = 'assets/images/velji-mart-icon.svg';
    }
  }

  addPackageToCart(): void {
    const items = this.packageItems();
    if (items.length === 0) {
      alert('Your monthly grocery package is currently empty.');
      return;
    }

    let addedCount = 0;
    for (const item of items) {
      if (item.product.stock > 0) {
        const qtyToAdd = Math.min(item.quantity, item.product.stock);
        this.cartService.addToCart(item.product, qtyToAdd);
        addedCount += qtyToAdd;
      }
    }

    alert(`Successfully transferred ${addedCount} monthly grocery items to your shopping cart!`);
    this.router.navigate(['/cart']);
  }
}

