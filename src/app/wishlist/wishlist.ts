import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { ProductService } from '../services/product.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';
import { WishlistItem, WishlistService } from '../services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, FormsModule, NavbarComponent],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Wishlist {
  readonly wishlist = inject(WishlistService);
  readonly cartService = inject(CartService);
  readonly productService = inject(ProductService);
  readonly settings = inject(SettingsService);
  private readonly router = inject(Router);

  readonly items = this.wishlist.wishlist;
  readonly count = this.wishlist.itemCount;
  readonly isEmpty = this.wishlist.isEmpty;

  formatPrice(price: number): string {
    return this.settings.formatPrice(price);
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  getLiveStock(item: WishlistItem): number {
    const live = this.productService.getProductById(item.productId);
    return live ? live.stock : item.stock;
  }

  readonly fallbackImage = '/assets/images/placeholder.svg';

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  isAvailable(item: WishlistItem): boolean {
    return this.getLiveStock(item) > 0;
  }

  removeFromWishlist(item: WishlistItem): void {
    this.wishlist.remove(item.productId);
  }

  addToCart(item: WishlistItem): void {
    const live = this.productService.getProductById(item.productId);
    if (!live || live.stock <= 0) {
      alert(`Sorry, "${item.name}" is currently out of stock.`);
      return;
    }

    const result = this.cartService.addToCart(live, 1);
    if (result === 'Added to cart' || result === 'Updated cart') {
      alert(`Added "${item.name}" to your shopping basket!`);
    } else {
      alert(`Could not add "${item.name}" to your shopping basket: ${result}.`);
    }
  }

  moveAllToCart(): void {
    const current = this.items();
    if (current.length === 0) return;

    let addedCount = 0;
    const failedItems: string[] = [];

    for (const item of current) {
      const live = this.productService.getProductById(item.productId);
      const result = live && live.stock > 0 ? this.cartService.addToCart(live, 1) : 'Out of stock';
      if (result === 'Added to cart' || result === 'Updated cart') {
        addedCount++;
      } else {
        failedItems.push(`${item.name} (${result})`);
      }
    }

    if (addedCount > 0) {
      let msg = `Added ${addedCount} available items to your basket!`;
      if (failedItems.length > 0) {
        msg += ` Could not add: ${failedItems.join(', ')}.`;
      }
      alert(msg);
      this.router.navigate(['/cart']);
    } else {
      const failures = failedItems.length > 0 ? `: ${failedItems.join(', ')}` : '';
      alert(`None of the saved wishlist items could be added to your basket${failures}.`);
    }
  }

  clearWishlist(): void {
    if (confirm('Are you sure you want to clear your entire wishlist?')) {
      this.wishlist.clear();
    }
  }
}
