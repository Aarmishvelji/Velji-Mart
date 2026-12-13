import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  computed,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DairyHubService, DairyProduct, DairyCategory } from '../services/dairy-hub.service';
import { CartService } from '../services/cart.service';
import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-dairy-hub',
  templateUrl: './dairy-hub.html',
  styleUrl: './dairy-hub.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink],
})
export class DairyHubComponent {
  readonly dairy = inject(DairyHubService);
  readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  readonly selectedProduct = signal<DairyProduct | null>(null);
  readonly addedToCartId = signal<string | null>(null);
  readonly cartMessage = signal('');

  private readonly storeProductSlugsByDairyId: Readonly<Record<string, string>> = {
    'dairy-001': 'fresh-farm-milk',
    'dairy-009': 'desi-ghee',
    'dairy-010': 'unsalted-butter',
    'dairy-012': 'plain-yogurt-dahi',
    'dairy-013': 'fresh-dairy-thick-cream-malai',
    'dairy-015': 'unsweetened-khoya',
    'dairy-016': 'paneer',
  };

  get searchTerm() { return this.dairy.searchTerm(); }
  set searchTerm(v: string) { this.dairy.searchTerm.set(v); }

  get selectedCategory() { return this.dairy.selectedCategory(); }
  set selectedCategory(v: DairyCategory | 'All') { this.dairy.selectedCategory.set(v); }

  get selectedLactoseStatus() { return this.dairy.selectedLactoseStatus(); }
  set selectedLactoseStatus(v: string) { this.dairy.selectedLactoseStatus.set(v); }

  get showVeganOnly() { return this.dairy.showVeganOnly(); }
  set showVeganOnly(v: boolean) { this.dairy.showVeganOnly.set(v); }

  get showAvailableOnly() { return this.dairy.showAvailableOnly(); }
  set showAvailableOnly(v: boolean) { this.dairy.showAvailableOnly.set(v); }

  readonly stats = computed(() => {
    const all = this.dairy.allProducts;
    return {
      total: all.length,
      available: all.filter((p) => p.availableAt).length,
      vegan: all.filter((p) => p.isVegan).length,
      lactoseFree: all.filter((p) => p.lactoseStatus === 'Lactose-Free' || p.lactoseStatus === 'Dairy-Free').length,
    };
  });

  readonly filteredProducts = this.dairy.filteredProducts;

  openModal(product: DairyProduct): void {
    this.selectedProduct.set(product);
  }

  closeModal(): void {
    this.selectedProduct.set(null);
  }

  addToCart(product: DairyProduct): void {
    if (!product.availableAt) {
      this.cartMessage.set(`${product.name} is not currently available at Velji Mart.`);
      return;
    }

    const slug = this.storeProductSlugsByDairyId[product.id];
    const storeProduct = slug ? this.productService.getProductBySlug(slug) : undefined;
    if (!storeProduct) {
      this.cartMessage.set(`${product.name} is not in the Velji Mart product catalog.`);
      return;
    }

    const result = this.cartService.addToCart(storeProduct, 1);
    if (result !== 'Added to cart' && result !== 'Updated cart') {
      this.cartMessage.set(`${product.name}: ${result}.`);
      return;
    }

    this.addedToCartId.set(product.id);
    this.cartMessage.set(`${product.name}: ${result}.`);
    setTimeout(() => this.addedToCartId.set(null), 2000);
  }

  getLactoseBadgeClass(status: string): string {
    switch (status) {
      case 'Contains Lactose': return 'badge-lactose-high';
      case 'Low Lactose':      return 'badge-lactose-low';
      case 'Lactose-Free':     return 'badge-lactose-free';
      case 'Dairy-Free':       return 'badge-dairy-free';
      default:                 return 'badge-unknown';
    }
  }

  private readonly imageByQuery: Readonly<Record<string, string>> = {
    'fresh cow milk white glass': '/IMAGE/cow-milk-pakistani.jpg',
    'buffalo milk fresh dairy Pakistan': '/IMAGE/buffalo-milk-pakistani.jpg',
    'fresh goat milk natural dairy': '/IMAGE/goat-milk-pakistani.jpg',
    'camel milk desert natural health': 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Camel_milk.JPG',
    'almond milk unsweetened plant based': 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Raw_almond_milk_2.jpg',
    'oat milk plant based creamy': 'https://upload.wikimedia.org/wikipedia/commons/c/c8/Oat_milk_glass_and_bottles.jpg',
    'soy milk plant protein dairy free': 'https://upload.wikimedia.org/wikipedia/commons/f/fc/004-soymilk.jpg',
    'coconut milk creamy tropical cooking': 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Cononut_milk.JPG',
    'desi ghee golden clarified butter Pakistan': 'https://upload.wikimedia.org/wikipedia/commons/d/db/Desi_ghee.JPG',
    'fresh white butter traditional desi makhan': 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Desi_makhan.jpg',
    'coconut butter vegan dairy free jar': 'https://upload.wikimedia.org/wikipedia/commons/1/15/Coconut-butter.JPG',
    'fresh dahi yogurt Pakistan creamy white bowl': 'https://upload.wikimedia.org/wikipedia/commons/4/45/Curd_in_a_traditional_Manipuri_earthen_pot.JPG',
    'fresh cream malai thick dairy Pakistan': 'https://upload.wikimedia.org/wikipedia/commons/8/80/Sour_Cream.jpg',
    'khoya mawa reduced milk solid sweets Pakistan': 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Khoya.JPG',
    'fresh paneer white cheese South Asian': 'https://upload.wikimedia.org/wikipedia/commons/3/36/Panir_Paneer_Indian_cheese_fresh.jpg',
    'kheer rice pudding Pakistani dessert milk cardamom': 'https://upload.wikimedia.org/wikipedia/commons/4/46/Kheer.jpg',
    'infant baby formula milk tin white can': 'https://upload.wikimedia.org/wikipedia/commons/8/8b/PowderedMilk.jpg',
  };

  getImageUrl(query: string): string {
    return this.imageByQuery[query] || '/assets/images/placeholder.svg';
  }

  clearFilters(): void {
    this.dairy.searchTerm.set('');
    this.dairy.selectedCategory.set('All');
    this.dairy.selectedLactoseStatus.set('All');
    this.dairy.showVeganOnly.set(false);
    this.dairy.showAvailableOnly.set(false);
  }
}
