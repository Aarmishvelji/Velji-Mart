import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { CartService } from './cart.service';
import { ProductService, StoreProduct } from './product.service';

export interface WishlistItem {
  productId: number;
  name: string;
  category: string;
  price: number;
  unit: string;
  image: string;
  stock: number;
  slug?: string;
  addedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private readonly STORAGE_KEY = 'velji-wishlist';
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);

  private readonly items = signal<WishlistItem[]>(this.readInitial());

  readonly wishlist = this.items.asReadonly();
  readonly itemCount = computed(() => this.items().length);
  readonly isEmpty = computed(() => this.items().length === 0);

  constructor() {
    effect(() => {
      const current = this.items();
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(current));
      }
    });
  }

  private readInitial(): WishlistItem[] {
    if (typeof localStorage === 'undefined') return [];
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  isInWishlist(productId: number): boolean {
    return this.items().some((item) => item.productId === productId);
  }

  toggle(product: StoreProduct): boolean {
    if (this.isInWishlist(product.id)) {
      this.remove(product.id);
      return false;
    } else {
      this.add(product);
      return true;
    }
  }

  add(product: StoreProduct): void {
    if (this.isInWishlist(product.id)) return;

    const entry: WishlistItem = {
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      unit: product.unit,
      image: product.image,
      stock: product.stock,
      slug: product.slug,
      addedAt: new Date().toISOString(),
    };

    this.items.update((current) => [entry, ...current]);
  }

  remove(productId: number): void {
    this.items.update((current) => current.filter((item) => item.productId !== productId));
  }

  clear(): void {
    this.items.set([]);
  }

  moveToCart(productId: number, quantity: number = 1): boolean {
    const liveProduct = this.productService.getProductById(productId);
    if (!liveProduct || liveProduct.stock <= 0) {
      return false;
    }

    const result = this.cartService.addToCart(liveProduct, quantity);
    return result === 'Added to cart' || result === 'Updated cart';
  }
}
