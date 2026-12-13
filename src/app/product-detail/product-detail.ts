import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CartDialog } from '../cart-dialog/cart-dialog';
import { NavbarComponent } from '../navbar/navbar';
import { ReviewsComponent } from '../reviews/reviews';
import { CartService } from '../services/cart.service';
import { ProductPackageVariant, ProductService, StoreProduct } from '../services/product.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';
import { WishlistService } from '../services/wishlist.service';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, FormsModule, RouterLink, ReviewsComponent, CartDialog, NavbarComponent],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  readonly settings = inject(SettingsService);
  readonly wishlist = inject(WishlistService);

  readonly fallbackImage = '/assets/images/placeholder.svg';

  onImageError(event: Event): void {
    this.handleImgError(event);
  }

  product = signal<StoreProduct | null>(null);
  relatedProducts = signal<StoreProduct[]>([]);
  cartCount = 0;
  quantity = signal<number>(1);
  showQrModal = signal<boolean>(false);
  isCartDialogOpen = signal<boolean>(false);

  selectedVariant = signal<ProductPackageVariant | null>(null);

  readonly activePrice = computed(() => {
    const v = this.selectedVariant();
    if (v) return v.price;
    return this.product()?.price ?? 0;
  });

  readonly activeUnit = computed(() => {
    const v = this.selectedVariant();
    if (v) return v.weight;
    return this.product()?.unit ?? '';
  });

  readonly activeStock = computed(() => {
    const v = this.selectedVariant();
    if (v) return v.stock;
    return this.product()?.stock ?? 0;
  });

  readonly stockStatus = computed(() => {
    const stock = this.activeStock();
    return this.productService.getStockStatus(stock);
  });

  readonly batchNumber = computed(() => {
    const p = this.product();
    return p ? `VM-PK-${(p.id * 149 + 1000).toString().slice(0, 5)}` : 'VM-PK-90210';
  });

  readonly originLocation = computed(() => {
    const p = this.product();
    if (!p) return 'Certified Pakistani Farm';
    const cat = p.category.toLowerCase();
    if (cat.includes('dry fruit')) return 'Hunza Valley & Quetta Orchards, Pakistan';
    if (cat.includes('seed')) return 'Southern Punjab & Badin Organic Co-ops, Pakistan';
    if (cat.includes('gond') || cat.includes('traditional')) return 'Baluchistan & Thar Herbal Reserves, Pakistan';
    if (cat.includes('fruit')) return 'Sindh & Punjab Fresh Orchards';
    if (cat.includes('atta') || cat.includes('flour')) return 'Punjab Mills & Organic Stone Grinders, Pakistan';
    if (cat.includes('sugar') || cat.includes('sweetener')) return 'Sindh Sugarcane Belt & Traditional Gur Co-ops';
    if (cat.includes('vegetable') || cat.includes('herb')) return 'Malir Farm Belt, Karachi';
    return 'Karachi Central Processing Hub, Pakistan';
  });

  readonly authenticUsageNote = computed(() => {
    const p = this.product();
    if (!p) return null;
    const name = p.name.toLowerCase();
    if (name.includes('gond katira')) {
      return {
        type: 'cooling',
        heading: '❄️ Traditional Cooling Taseer (Summer Refreshment)',
        text: 'Soak 1 teaspoon crystals in 1 cup of clean cold water overnight. It will expand 10-fold into translucent cooling jelly. Mix with milk, rose sharbat, or lemon drink. NEVER fry in ghee or oil!',
      };
    }
    if (name.includes('edible gond') || name.includes('dink')) {
      return {
        type: 'warming',
        heading: '🔥 Warming Dink Taseer (Winter Energy & Panjiri)',
        text: 'Fry on low heat in pure desi ghee until it puffs up like crispy white popcorn. Grind or mix into traditional Panjiri or Gond Ke Laddu for joint support and stamina. Do not soak in cold water.',
      };
    }
    if (name.includes('tukhm-e-balanga')) {
      return {
        type: 'cooling',
        heading: '🌱 Natural Gel Soak (Tukhm-e-Balanga)',
        text: 'Soak in room temperature water for 15 minutes before drinking. Perfect for falooda, nimbu pani, and summer digestive health.',
      };
    }
    return null;
  });

  ngOnInit(): void {
    this.cartCount = this.cartService.itemCount();
    this.route.paramMap.subscribe((params) => {
      const identifier = params.get('id') ?? '';
      const item = this.productService.getProductByIdOrSlug(identifier) ?? null;

      if (!item) {
        this.router.navigate(['/shop']);
        return;
      }

      this.product.set(item);
      this.quantity.set(1);

      if (item.packageVariants && item.packageVariants.length > 0) {
        this.selectedVariant.set(item.packageVariants[0]);
      } else {
        this.selectedVariant.set(null);
      }

      this.relatedProducts.set(
        this.productService
          .allProducts()
          .filter((p) => p.category === item.category && p.id !== item.id)
          .slice(0, 4)
      );

      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  selectVariant(variant: ProductPackageVariant): void {
    this.selectedVariant.set(variant);
    this.quantity.set(1);
  }

  formatPrice(value: number): string {
    return this.settings.formatPrice(value);
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  handleImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  changeQty(delta: number): void {
    const p = this.product();
    if (!p) return;
    const maxStock = this.activeStock();
    const next = this.quantity() + delta;
    if (next >= 1 && next <= maxStock) {
      this.quantity.set(next);
    }
  }

  addToCart(): void {
    const p = this.product();
    const stock = this.activeStock();
    if (!p || stock <= 0) return;
    const qty = this.quantity();
    const variant = this.selectedVariant() ?? undefined;
    const message = this.cartService.addToCart(p, qty, variant);
    this.cartCount = this.cartService.itemCount();
    alert(message);
  }

  openCartDialog(): void {
    this.isCartDialogOpen.set(true);
  }

  closeCartDialog(): void {
    this.isCartDialogOpen.set(false);
  }

  onConfirmCartDialog(event: { product: StoreProduct; quantity: number; variant?: ProductPackageVariant }): void {
    const msg = this.cartService.addToCart(event.product, event.quantity, event.variant);
    this.cartCount = this.cartService.itemCount();
    this.closeCartDialog();
    alert(msg);
  }

  toggleQrModal(): void {
    this.showQrModal.update((v) => !v);
  }

  toggleWishlist(targetProduct?: StoreProduct, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    const p = targetProduct ?? this.product();
    if (p) {
      this.wishlist.toggle(p);
    }
  }

  isInWishlist(productId?: number): boolean {
    const id = productId ?? this.product()?.id;
    return id !== undefined ? this.wishlist.isInWishlist(id) : false;
  }
}