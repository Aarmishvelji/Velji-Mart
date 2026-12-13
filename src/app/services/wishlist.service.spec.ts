import { TestBed } from '@angular/core/testing';
import { StoreProduct } from './product.service';
import { WishlistService } from './wishlist.service';

describe('WishlistService', () => {
  let service: WishlistService;

  const mockProduct: StoreProduct = {
    id: 999,
    name: 'Test Raw Honey',
    category: 'Natural Food Essentials',
    price: 350,
    unit: '250g Jar',
    image: 'https://example.com/honey.jpg',
    stock: 15,
    description: 'Pure natural sidr honey',
    ingredients: '100% Raw Wildflower Sidr Honey',
    featured: false,
  };

  const mockOutOfStockProduct: StoreProduct = {
    id: 998,
    name: 'Test Out of Stock Honey',
    category: 'Natural Food Essentials',
    price: 400,
    unit: '250g Jar',
    image: 'https://example.com/honey2.jpg',
    stock: 0,
    description: 'Out of stock honey',
    ingredients: '100% Raw Sidr Honey',
    featured: false,
  };

  beforeEach(() => {
    localStorage.removeItem('velji-wishlist');
    TestBed.configureTestingModule({});
    service = TestBed.inject(WishlistService);
    service.clear();
  });

  afterEach(() => {
    service.clear();
    localStorage.removeItem('velji-wishlist');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with empty wishlist', () => {
    expect(service.wishlist().length).toBe(0);
    expect(service.itemCount()).toBe(0);
    expect(service.isEmpty()).toBe(true);
  });

  it('should add item and update signals', () => {
    service.add(mockProduct);
    expect(service.wishlist().length).toBe(1);
    expect(service.itemCount()).toBe(1);
    expect(service.isEmpty()).toBe(false);
    expect(service.isInWishlist(mockProduct.id)).toBe(true);
    expect(service.wishlist()[0].name).toBe('Test Raw Honey');
  });

  it('should prevent duplicate wishlist entries', () => {
    service.add(mockProduct);
    service.add(mockProduct);
    expect(service.wishlist().length).toBe(1);
    expect(service.itemCount()).toBe(1);
  });

  it('should remove item by product id', () => {
    service.add(mockProduct);
    expect(service.isInWishlist(mockProduct.id)).toBe(true);

    service.remove(mockProduct.id);
    expect(service.isInWishlist(mockProduct.id)).toBe(false);
    expect(service.itemCount()).toBe(0);
    expect(service.isEmpty()).toBe(true);
  });

  it('should toggle item correctly (add if absent, remove if present)', () => {
    const added = service.toggle(mockProduct);
    expect(added).toBe(true);
    expect(service.isInWishlist(mockProduct.id)).toBe(true);

    const removed = service.toggle(mockProduct);
    expect(removed).toBe(false);
    expect(service.isInWishlist(mockProduct.id)).toBe(false);
  });

  it('should clear all items', () => {
    service.add(mockProduct);
    service.add(mockOutOfStockProduct);
    expect(service.itemCount()).toBe(2);

    service.clear();
    expect(service.itemCount()).toBe(0);
    expect(service.isEmpty()).toBe(true);
  });
});
