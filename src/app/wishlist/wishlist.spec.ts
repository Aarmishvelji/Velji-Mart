import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ProductService, StoreProduct } from '../services/product.service';
import { WishlistService } from '../services/wishlist.service';
import { Wishlist } from './wishlist';

describe('Wishlist', () => {
  let component: Wishlist;
  let fixture: ComponentFixture<Wishlist>;
  let wishlistService: WishlistService;
  let productService: ProductService;

  const mockProduct: StoreProduct = {
    id: 1,
    name: 'California Almonds (Badam Giri)',
    category: 'Dry Fruits and Nuts',
    price: 380,
    unit: '150g Pack',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    stock: 45,
    description: 'Fresh raw almonds',
    ingredients: '100% Raw Shelled Almonds (Badam)',
    featured: true,
  };

  beforeEach(async () => {
    localStorage.removeItem('velji-wishlist');

    await TestBed.configureTestingModule({
      imports: [Wishlist],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Wishlist);
    component = fixture.componentInstance;
    wishlistService = TestBed.inject(WishlistService);
    productService = TestBed.inject(ProductService);
    wishlistService.clear();
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    wishlistService.clear();
    localStorage.removeItem('velji-wishlist');
  });

  it('should create the Wishlist component', () => {
    expect(component).toBeTruthy();
  });

  it('should reflect empty wishlist initially', () => {
    expect(component.isEmpty()).toBe(true);
    expect(component.count()).toBe(0);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-wishlist-card')).toBeTruthy();
  });

  it('should display saved products when items exist', async () => {
    wishlistService.add(mockProduct);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isEmpty()).toBe(false);
    expect(component.count()).toBe(1);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.wishlist-card')).toBeTruthy();
    expect(compiled.textContent).toContain('California Almonds');
  });

  it('should remove product when remove button is clicked', async () => {
    wishlistService.add(mockProduct);
    fixture.detectChanges();
    await fixture.whenStable();

    const item = component.items()[0];
    component.removeFromWishlist(item);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.count()).toBe(0);
    expect(component.isEmpty()).toBe(true);
  });

  it('should check live availability correctly', () => {
    wishlistService.add(mockProduct);
    const item = component.items()[0];
    expect(component.isAvailable(item)).toBe(true);
  });

  it('should report a rejected add-to-cart result instead of claiming success', () => {
    wishlistService.add(mockProduct);
    const item = component.items()[0];
    vi.spyOn(component.cartService, 'addToCart').mockReturnValue('Only 45 unit(s) available');
    const alertSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => undefined);

    component.addToCart(item);

    expect(alertSpy).toHaveBeenCalledWith(
      'Could not add "California Almonds (Badam Giri)" to your shopping basket: Only 45 unit(s) available.'
    );
    alertSpy.mockRestore();
  });

  it('should not count rejected wishlist items as added or navigate to the cart', () => {
    wishlistService.add(mockProduct);
    vi.spyOn(component.cartService, 'addToCart').mockReturnValue('Only 45 unit(s) available');
    const alertSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => undefined);
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate');

    component.moveAllToCart();

    expect(alertSpy).toHaveBeenCalledWith(
      'None of the saved wishlist items could be added to your basket: California Almonds (Badam Giri) (Only 45 unit(s) available).'
    );
    expect(navigateSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });
});
