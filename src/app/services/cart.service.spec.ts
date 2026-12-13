import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CartService } from './cart.service';
import { ProductService, StoreProduct } from './product.service';

describe('CartService package variants', () => {
  let service: CartService;
  let productService: ProductService;

  const product: StoreProduct = {
    id: 9876,
    name: 'Test Product',
    category: 'Test',
    price: 100,
    unit: 'Large pack',
    stock: 100,
    image: 'test.jpg',
    description: 'Test product',
    ingredients: 'Test ingredients',
    packageVariants: [
      { weight: 'Small pack', price: 30, stock: 2 },
      { weight: 'Large pack', price: 100, stock: 8 },
    ],
  };

  beforeEach(() => {
    localStorage.removeItem('velji-cart');
    localStorage.removeItem('velji-orders');
    TestBed.configureTestingModule({});
    productService = TestBed.inject(ProductService);
    vi.spyOn(productService, 'getProductById').mockImplementation((productId: number) =>
      productId === product.id ? product : undefined
    );
    service = TestBed.inject(CartService);
  });

  afterEach(() => {
    localStorage.removeItem('velji-cart');
    localStorage.removeItem('velji-orders');
  });

  it('keeps package variants as independent cart rows and supports independent removal', () => {
    expect(service.addToCart(product, 1, product.packageVariants![0])).toBe('Added to cart');
    expect(service.addToCart(product, 2, product.packageVariants![1])).toBe('Added to cart');

    service.remove(product.id, 'Small pack');

    const items = service.readCart();
    expect(items.length).toBe(1);
    expect(items[0].selectedWeight).toBe('Large pack');
    expect(items[0].quantity).toBe(2);
  });

  it('uses the selected variant stock for adding and quantity changes', () => {
    expect(service.addToCart(product, 3, product.packageVariants![0])).toBe('Only 2 unit(s) available');
    expect(service.addToCart(product, 1, product.packageVariants![0])).toBe('Added to cart');
    expect(service.addToCart(product, 1, product.packageVariants![1])).toBe('Added to cart');
    expect(service.increase(product.id, 'Small pack')).toBe('Updated quantity');
    expect(service.increase(product.id, 'Small pack')).toBe('Only 2 unit(s) available');
    expect(service.decrease(product.id, 'Small pack')).toBe('Updated quantity');

    expect(service.readCart().map((item) => [item.selectedWeight, item.quantity])).toEqual([
      ['Small pack', 1],
      ['Large pack', 1],
    ]);
  });

  it('passes variant identity to order stock handling', () => {
    service.addToCart(product, 2, product.packageVariants![1]);
    vi.spyOn(productService, 'reduceStockForOrder').mockReturnValue(true);

    const order = service.placeOrder({
      customerName: 'Test Customer',
      phone: '123456789',
      address: 'Test address',
      city: 'Karachi',
    });

    expect(order?.items[0].selectedWeight).toBe('Large pack');
    expect(productService.reduceStockForOrder).toHaveBeenCalledWith([
      { productId: product.id, quantity: 2, selectedWeight: 'Large pack' },
    ]);
  });

  it('adds a Sunnah Foods catalog product to the existing cart', () => {
    const ajwaDates = productService.allProducts().find((entry) => entry.id === 200)!;

    expect(service.addToCart(ajwaDates)).toBe('Added to cart');
    expect(service.readCart()[0]).toMatchObject({
      productId: 200,
      name: 'Ajwa Dates (Khajoor)',
      category: 'Sunnah Foods & Prophetic Foods',
      price: 480,
    });
  });
});
