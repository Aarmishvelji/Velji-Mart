import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { DairyHubService } from '../services/dairy-hub.service';
import { CartService } from '../services/cart.service';
import { ProductService } from '../services/product.service';
import { DairyHubComponent } from './dairy-hub';

describe('DairyHubComponent cart integration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DairyHubComponent],
      providers: [provideRouter([])],
    });
  });

  it('adds a catalog-backed dairy product through CartService', () => {
    const component = TestBed.createComponent(DairyHubComponent).componentInstance;
    const dairyProduct = TestBed.inject(DairyHubService).allProducts.find(
      (product) => product.id === 'dairy-009'
    )!;
    const productService = TestBed.inject(ProductService);
    const cartService = TestBed.inject(CartService);
    const catalogProduct = productService.getProductBySlug('desi-ghee')!;
    const addToCart = vi.spyOn(cartService, 'addToCart').mockReturnValue('Updated cart');

    component.addToCart(dairyProduct);

    expect(addToCart).toHaveBeenCalledWith(catalogProduct, 1);
    expect(component.addedToCartId()).toBe(dairyProduct.id);
    expect(component.cartMessage()).toContain('Updated cart');
  });

  it('reports products without a catalog match instead of showing a false success', () => {
    const component = TestBed.createComponent(DairyHubComponent).componentInstance;
    const dairyProduct = TestBed.inject(DairyHubService).allProducts.find(
      (product) => product.id === 'dairy-002'
    )!;
    const addToCart = vi.spyOn(TestBed.inject(CartService), 'addToCart');

    component.addToCart(dairyProduct);

    expect(addToCart).not.toHaveBeenCalled();
    expect(component.addedToCartId()).toBeNull();
    expect(component.cartMessage()).toContain('not in the Velji Mart product catalog');
  });
});
