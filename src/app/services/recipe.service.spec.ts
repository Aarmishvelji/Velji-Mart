import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { ProductService, StoreProduct } from './product.service';
import { RecipeService } from './recipe.service';

describe('RecipeService', () => {
  const product: StoreProduct = {
    id: 1,
    name: 'Almonds',
    category: 'Dry Fruits',
    price: 100,
    unit: 'Pack',
    image: '',
    stock: 5,
    description: 'Almonds',
    ingredients: 'Almonds',
    featured: false,
  };
  let addToCart: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    addToCart = vi.fn().mockReturnValue('Only 5 unit(s) available');
    TestBed.configureTestingModule({
      providers: [
        RecipeService,
        { provide: ProductService, useValue: { getProductById: vi.fn().mockReturnValue(product) } },
        { provide: CartService, useValue: { addToCart } },
      ],
    });
  });

  it('should count only ingredients accepted by CartService', () => {
    const result = TestBed.inject(RecipeService).addRecipeIngredientsToCart([
      { name: 'Almonds', quantityText: '1 pack', baseAmount: 1, unit: 'pack', productId: 1 },
    ]);

    expect(result.addedCount).toBe(0);
    expect(result.unavailableCount).toBe(1);
    expect(result.addedNames).toEqual([]);
    expect(addToCart).toHaveBeenCalledOnce();
  });

  it('should count CartService successes as added', () => {
    addToCart.mockReturnValue('Added to cart');

    const result = TestBed.inject(RecipeService).addRecipeIngredientsToCart([
      { name: 'Almonds', quantityText: '1 pack', baseAmount: 1, unit: 'pack', productId: 1 },
    ]);

    expect(result.addedCount).toBe(1);
    expect(result.unavailableCount).toBe(0);
    expect(result.addedNames).toEqual(['Almonds']);
  });
});
