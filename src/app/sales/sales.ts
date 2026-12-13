import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { ProductService, StoreProduct } from '../services/product.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-sales',
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent],
  templateUrl: './sales.html',
  styleUrl: './sales.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sales implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  readonly settings = inject(SettingsService);

  readonly dealsFilter = signal<'all' | 'atta' | 'sweeteners' | 'spices' | 'seasonal'>('all');
  readonly allSaleProducts = signal<StoreProduct[]>([]);

  readonly filteredDeals = computed(() => {
    const list = this.allSaleProducts();
    const filter = this.dealsFilter();

    if (filter === 'atta') {
      return list.filter((p) => p.category.includes('Atta'));
    }
    if (filter === 'sweeteners') {
      return list.filter((p) => p.category.includes('Sweeteners'));
    }
    if (filter === 'spices') {
      return list.filter((p) => p.category.includes('Spices'));
    }
    if (filter === 'seasonal') {
      return list.filter((p) => p.stock <= 40 || p.featured);
    }
    return list;
  });

  ngOnInit(): void {
    const sales = this.productService.getSaleProducts();
    this.allSaleProducts.set(sales);
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  getCartCount(): number {
    return this.cartService.itemCount();
  }

  getSavingsAmount(product: StoreProduct): number {
    if (!product.originalPrice || product.originalPrice <= product.price) return 0;
    return product.originalPrice - product.price;
  }

  readonly fallbackImage = '/assets/images/placeholder.svg';

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  addToCart(product: StoreProduct): void {
    if (product.stock <= 0) {
      alert('This deal product is currently out of stock.');
      return;
    }
    const msg = this.cartService.addToCart(product, 1);
    alert(msg);
  }
}

