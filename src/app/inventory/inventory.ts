import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartDialog } from '../cart-dialog/cart-dialog';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { I18nService } from '../services/i18n.service';
import { ProductFilters, ProductPackageVariant, ProductService, StoreProduct } from '../services/product.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';
import { WishlistService } from '../services/wishlist.service';

export interface WeeklyBundle {
  id: string;
  title: string;
  tagline: string;
  badge: string;
  productIds: number[];
  description: string;
}

@Component({
  selector: 'app-inventory',
  imports: [CommonModule, FormsModule, RouterLink, CartDialog, NavbarComponent],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inventory implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  readonly settings = inject(SettingsService);
  readonly wishlist = inject(WishlistService);
  readonly i18n = inject(I18nService);

  activeView = signal<'catalog' | 'budget' | 'weekly'>('catalog');

  allFilteredProducts: StoreProduct[] = [];
  paginatedProducts: StoreProduct[] = [];

  categoryOptions: Array<{ name: string; count: number }> = [];
  selectedCategory = 'All';
  searchTerm = '';
  maxCatalogPrice = 500;
  priceCap = 500;
  sortMode: ProductFilters['sort'] = 'featured';
  inStockOnly = false;

  currentPage = 1;
  readonly pageSize = 12;
  totalPages = 1;

  cartCount = 0;
  selectedProductForDialog = signal<StoreProduct | null>(null);
  isCartDialogOpen = signal<boolean>(false);

  readonly budgetTiers = [150, 300, 499] as const;
  selectedBudgetTier = signal<number>(300);
  budgetBasket = signal<Array<{ product: StoreProduct; quantity: number }>>([]);
  budgetFeedback = signal<string>('');

  readonly budgetSpent = computed(() =>
    this.budgetBasket().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );

  readonly budgetRemaining = computed(() => this.selectedBudgetTier() - this.budgetSpent());

  readonly budgetPercentage = computed(() => {
    const tier = this.selectedBudgetTier();
    if (tier <= 0) return 0;
    return Math.min(100, Math.round((this.budgetSpent() / tier) * 100));
  });

  readonly budgetEligibleProducts = computed(() => {
    const remaining = this.budgetRemaining();
    return this.productService
      .allProducts()
      .filter((p) => p.stock > 0 && p.price <= remaining);
  });

  readonly weeklyBundles: WeeklyBundle[] = [
    {
      id: 'immunity-vitality',
      title: 'Family Immunity & Vitality Basket',
      tagline: 'Pure Beri Honey, Turmeric, Chia Seeds & Gond Katira',
      badge: 'Bestseller Bundle',
      productIds: [205, 46, 21, 62], // Sidr Honey, Kalonji, Masoor, Gond Katira
      description: 'Strengthen daily wellness naturally with pure Sidr honey, natural seeds, and summer cooling Gond Katira.',
    },
    {
      id: 'summer-cooling',
      title: 'Traditional Karachi Summer Cooling Basket',
      tagline: 'Gond Katira, Tukhm-e-Balanga, Barley & Natural Isabgol',
      badge: 'Hydration & Digestive',
      productIds: [62, 64, 65, 263], // Gond Katira, Tukhm-e-Balanga, Isabgol, Barley Sattu
      description: 'The definitive Pakistani heat-relief combination. Clear guidance on preparing jelly Gond Katira drinks with Tukhm-e-Balanga and digestion-friendly Isabgol.',
    },
    {
      id: 'student-energy',
      title: 'Student & Active Brain Energy Basket',
      tagline: 'California Almonds, Akhrot Walnuts, Aseel Dates & Pumpkin Seeds',
      badge: 'Nutrient Rich',
      productIds: [10, 11, 15, 23], // Almonds, Walnuts, Dates, Pumpkin Seeds
      description: 'Clean energy for exam revision and busy workdays. Packed with natural omega fats, zinc, magnesium, and slow-release natural sugars.',
    },
    {
      id: 'fresh-kitchen',
      title: 'Everyday Fresh Farm Produce Essentials',
      tagline: 'Farm Bananas, Organic Spinach, Fresh Mint & Desi Garlic',
      badge: 'Fresh Harvest',
      productIds: [1, 7, 8, 45], // Bananas, Spinach, Mint, Garlic
      description: 'Daily fresh produce essentials directly from Sindh farms, perfectly packaged for small families under Rs. 500.',
    },
  ];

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
    'Garden Area & Liaquatabad',
    'Other Areas',
  ];
  selectedKarachiArea = signal<string>('Clifton (Blocks 1-9)');

  readonly karachiAreaEstimate = computed(() => {
    const area = this.selectedKarachiArea();
    if (area.includes('Bahria') || area.includes('Scheme 33')) {
      return {
        speed: 'Within 24-48 hours via Velji Express',
        feeNotice: 'Standard COD: Rs. 250 (Free for orders over Rs. 2,500)',
        codAvailable: true,
      };
    }
    return {
      speed: 'Same-day / Next morning delivery via Velji Express',
      feeNotice: 'Standard COD: Rs. 250 (Free for orders over Rs. 2,500)',
      codAvailable: true,
    };
  });

  ngOnInit(): void {
    this.maxCatalogPrice = Math.max(
      500,
      ...this.productService.allProducts().map((p) => Math.ceil(p.price / 50) * 50)
    );
    this.priceCap = this.maxCatalogPrice;
    this.cartCount = this.cartService.itemCount();

    this.route.queryParams.subscribe((params) => {
      if (params['tab'] === 'budget') {
        this.activeView.set('budget');
      } else if (params['tab'] === 'weekly') {
        this.activeView.set('weekly');
      }

      if (params['category']) {
        const found = this.productService.getCategories().find(
          (c) => c.toLowerCase() === params['category'].toLowerCase()
        );
        if (found) {
          this.selectedCategory = found;
        }
      }
      if (params['q'] || params['search']) {
        this.searchTerm = params['q'] || params['search'];
      }
      this.refreshCategories();
      this.refresh();
    });
  }

  refreshCategories(): void {
    const counts = this.productService.getCategoryCounts();
    this.categoryOptions = [
      { name: 'All', count: counts['All'] ?? this.productService.allProducts().length },
      ...this.productService.getCategories().map((cat) => ({
        name: cat,
        count: counts[cat] ?? 0,
      })),
    ];
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.currentPage = 1;
    this.refresh();
  }

  refresh(): void {
    this.allFilteredProducts = this.productService.searchProducts({
      category: this.selectedCategory === 'All' ? undefined : this.selectedCategory,
      search: this.searchTerm,
      maxPrice: this.priceCap,
      sort: this.sortMode,
      inStockOnly: this.inStockOnly,
    });

    this.totalPages = Math.max(1, Math.ceil(this.allFilteredProducts.length / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;
    this.paginatedProducts = this.allFilteredProducts.slice(startIndex, startIndex + this.pageSize);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      const startIndex = (this.currentPage - 1) * this.pageSize;
      this.paginatedProducts = this.allFilteredProducts.slice(startIndex, startIndex + this.pageSize);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 180, behavior: 'smooth' });
      }
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  onProductImageError(event: Event): void {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.dataset['fallbackApplied'] !== 'true') {
      image.dataset['fallbackApplied'] = 'true';
      image.src = '/assets/images/placeholder.svg';
    }
  }

  formatPrice(value: number): string {
    return this.settings.formatPrice(value);
  }

  formatPkrPrice(value: number): string {
    return `PKR ${Math.round(value).toLocaleString('en-PK')}`;
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  getStockStatus(stock: number): string {
    return this.productService.getStockStatus(stock);
  }

  getStockClass(product: StoreProduct): string {
    const status = this.productService.getStockStatus(product.stock);
    return status === 'Low Stock' ? 'low' : status === 'Out of Stock' ? 'out' : 'in';
  }

  addToCart(product: StoreProduct, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    if (product.packageVariants && product.packageVariants.length > 0) {
      this.openCartDialog(product);
      return;
    }
    if (product.stock <= 0) {
      alert('This product is currently out of stock.');
      return;
    }
    const message = this.cartService.addToCart(product, 1);
    this.cartCount = this.cartService.itemCount();
    alert(message);
  }

  openCartDialog(product: StoreProduct, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.selectedProductForDialog.set(product);
    this.isCartDialogOpen.set(true);
  }

  closeCartDialog(): void {
    this.isCartDialogOpen.set(false);
    this.selectedProductForDialog.set(null);
  }

  onConfirmCartDialog(event: { product: StoreProduct; quantity: number; variant?: ProductPackageVariant }): void {
    const msg = this.cartService.addToCart(event.product, event.quantity, event.variant);
    this.cartCount = this.cartService.itemCount();
    this.closeCartDialog();
    alert(msg);
  }

  toggleWishlist(product: StoreProduct, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.wishlist.toggle(product);
  }

  isInWishlist(productId: number): boolean {
    return this.wishlist.isInWishlist(productId);
  }

  // ========== Budget Basket Builder Methods ==========
  setBudgetTier(tier: number): void {
    this.selectedBudgetTier.set(tier);
    this.budgetFeedback.set(`Budget cap set to Rs. ${tier}`);
  }

  addToBudgetBasket(product: StoreProduct): void {
    const remaining = this.budgetRemaining();
    if (product.price > remaining) {
      this.budgetFeedback.set(`⚠️ Cannot add ${product.name}. Exceeds remaining budget of Rs. ${remaining}.`);
      return;
    }

    const current = [...this.budgetBasket()];
    const existing = current.find((item) => item.product.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      current.push({ product, quantity: 1 });
    }
    this.budgetBasket.set(current);
    this.budgetFeedback.set(`Added ${product.name} to Budget Basket.`);
  }

  removeFromBudgetBasket(productId: number): void {
    const current = [...this.budgetBasket()];
    const index = current.findIndex((item) => item.product.id === productId);
    if (index !== -1) {
      if (current[index].quantity > 1) {
        current[index].quantity -= 1;
      } else {
        current.splice(index, 1);
      }
      this.budgetBasket.set(current);
    }
  }

  clearBudgetBasket(): void {
    this.budgetBasket.set([]);
    this.budgetFeedback.set('Budget basket cleared.');
  }

  transferBudgetBasketToCart(): void {
    const items = this.budgetBasket();
    if (items.length === 0) {
      alert('Your budget basket is empty. Please add items first.');
      return;
    }

    let addedCount = 0;
    for (const item of items) {
      this.cartService.addToCart(item.product, item.quantity);
      addedCount += item.quantity;
    }

    this.cartCount = this.cartService.itemCount();
    this.clearBudgetBasket();
    alert(`Transferred ${addedCount} item(s) to your main cart successfully! Proceed to checkout.`);
  }

  getBundleProducts(bundle: WeeklyBundle): StoreProduct[] {
    return bundle.productIds
      .map((id) => this.productService.getProductById(id))
      .filter((p): p is StoreProduct => p !== undefined);
  }

  getBundleTotal(bundle: WeeklyBundle): number {
    return this.getBundleProducts(bundle).reduce((sum, p) => sum + p.price, 0);
  }

  addWeeklyBundleToCart(bundle: WeeklyBundle): void {
    const products = this.getBundleProducts(bundle);
    let count = 0;
    for (const p of products) {
      if (p.stock > 0) {
        this.cartService.addToCart(p, 1);
        count++;
      }
    }
    this.cartCount = this.cartService.itemCount();
    alert(`Added "${bundle.title}" (${count} items) to your cart!`);
  }
}
