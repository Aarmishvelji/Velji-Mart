import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { ProductService, StoreProduct } from '../services/product.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';
import { WishlistService } from '../services/wishlist.service';
import { HeroTrolley3d } from './hero-trolley3d';

@Component({
  selector: 'app-home-page',
  imports: [CommonModule, FormsModule, RouterModule, HeroTrolley3d, NavbarComponent],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  readonly settings = inject(SettingsService);
  readonly wishlist = inject(WishlistService);

  readonly categories = [
    {
      title: 'Seeds & Nutrition',
      category: 'Seeds',
      subtitle: 'Chia, Flaxseeds, Pumpkin, Sesame',
      image: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Chia_seeds_in_a_cup.jpg',
    },
    {
      title: 'Dry Fruits & Nuts',
      category: 'Dry Fruits and Nuts',
      subtitle: 'Almonds, Walnuts, Cashews, Dates',
      image: '/IMAGE/stamina.jpg',
    },
    {
      title: 'Gond Katira & Traditional',
      category: 'Gond Katira and Traditional Ingredients',
      subtitle: 'Tragacanth, Edible Gond, Tukhm-e-Balanga',
      image: 'https://upload.wikimedia.org/wikipedia/commons/9/94/Tragacanth_%28By_R.Boroujerdi%29.JPG',
    },
    {
      title: 'Fresh Fruits',
      category: 'Fruits',
      subtitle: 'Apples, Seasonal Mangoes, Pomegranates',
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Fresh Vegetables',
      category: 'Vegetables',
      subtitle: 'Farm spinach, Carrots, Cucumbers',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Sunnah & Prophetic Foods',
      category: 'Sunnah Foods & Prophetic Foods',
      subtitle: 'Ajwa & Safawi Dates, Sidr Honey, Olive Oil, Kalonji & Talbina',
      image: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Dates-_also_known_as_Debino.jpg',
    },
    {
      title: 'Spices & Natural Masalay',
      category: 'Spices & Natural Masalay',
      subtitle: 'Whole spices, Degi biryani, Haldi, Lal Mirch & Garam Masala',
      image: 'https://upload.wikimedia.org/wikipedia/commons/6/68/Spices_cinnamon%2C_clove%2C_cardamon%2C_fennel%2C_black_pepper.jpg',
    },
    {
      title: 'Atta & Natural Flour',
      category: 'Atta & Natural Flour',
      subtitle: 'Whole wheat, Bajra, Jowar, Besan, Suji & Barley',
      image: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Wheat_flour.jpg',
    },
    {
      title: 'Sugarcane & Natural Sweeteners',
      category: 'Sugarcane & Natural Sweeteners',
      subtitle: 'Pure Desi Gur, Molasses, Raw Sugar & Cane',
      image: '/IMAGE/gur.jpg',
    },
    {
      title: 'Fish & Seafood',
      category: 'Fish and Seafood',
      subtitle: 'Freshwater Rohu, Catla, Hilsa, Surmai & Pomfret',
      image: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Scomberomorus_commerson_Pakistan.jpg',
    },
    {
      title: 'Neem & Botanicals',
      category: 'Neem and Botanical Products',
      subtitle: 'Neem powder, Moringa, Rose petals',
      image: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=900&q=80',
    },
  ];


  featuredProducts: StoreProduct[] = [];
  seasonalProducts: StoreProduct[] = [];
  reviews = [
    { name: 'Ayesha (Karachi)', text: 'The Gond Katira and Basil seeds quality was pristine. Small affordable pack sizes under Rs. 500 make trying natural items so convenient!', rating: 5 },
    { name: 'Hamza (Gulshan)', text: 'Fast same-day delivery with cash on delivery. Almonds and chia seeds were completely fresh.', rating: 5 },
    { name: 'Dr. Nadia (Clifton)', text: 'Very impressed with the transparent distinction between Gond Katira and Edible Gond with preparation directions.', rating: 5 },
  ];
  cartCount = 0;

  readonly fallbackImage = '/assets/images/placeholder.svg';

  onImageError(event: Event): void {
    this.handleImageError(event);
  }

  ngOnInit(): void {
    this.featuredProducts = this.productService.featuredProducts();
    this.seasonalProducts = this.productService.allProducts().filter((product) => product.stock <= 25).slice(0, 4);
    this.cartCount = this.cartService.itemCount();
  }

  formatPrice(value: number): string {
    return this.settings.formatPrice(value);
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  getStockStatus(stock: number): string {
    return this.productService.getStockStatus(stock);
  }

  getStockClass(stock: number): string {
    const status = this.productService.getStockStatus(stock);
    return status === 'Low Stock' ? 'low' : status === 'Out of Stock' ? 'out' : 'in';
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  addToCart(product: StoreProduct): void {
    const message = this.cartService.addToCart(product, 1);
    this.cartCount = this.cartService.itemCount();
    alert(message);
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
}
