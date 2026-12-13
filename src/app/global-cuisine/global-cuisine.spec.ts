import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartService } from '../services/cart.service';
import { GlobalCuisineService } from '../services/global-cuisine.service';
import { ProductService } from '../services/product.service';
import { RecipeService } from '../services/recipe.service';
import { GlobalCuisineComponent } from './global-cuisine';

describe('GlobalCuisineComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GlobalCuisineComponent],
      providers: [
        provideRouter([]),
        { provide: CartService, useValue: { addToCart: vi.fn() } },
        { provide: ProductService, useValue: { getProductById: vi.fn() } },
      ],
    });
  });

  it('includes every traditional recipe alongside cuisine recipes without losing source details', () => {
    const component = TestBed.createComponent(GlobalCuisineComponent).componentInstance;
    const recipes = component.allRecipes();
    const sourceRecipes = TestBed.inject(RecipeService).getAllRecipes();
    const globalRecipes = TestBed.inject(GlobalCuisineService).getAll();
    const traditionalRecipes = recipes.filter((recipe) => recipe.source === 'traditional');
    const traditional = recipes.find(
      (recipe) => recipe.source === 'traditional' && recipe.sourceRecipe.id === 'masoor-ki-daal'
    );

    expect(sourceRecipes).toHaveLength(54);
    expect(globalRecipes).toHaveLength(58);
    expect(globalRecipes.every((recipe) => recipe.flag.length > 0)).toBe(true);
    expect(recipes).toHaveLength(112);
    expect(recipes).toHaveLength(sourceRecipes.length + globalRecipes.length);
    expect(new Set(recipes.map((recipe) => recipe.id)).size).toBe(recipes.length);
    expect(traditionalRecipes.map((recipe) => recipe.sourceRecipe.id).sort())
      .toEqual(sourceRecipes.map((recipe) => recipe.id).sort());
    expect(traditional).toBeDefined();
    expect(traditional?.name).toBe('Masoor Ki Daal');
    expect(traditional?.ingredients[0].quantityText).toBe('1 cup (200g)');
    expect(traditional?.instructions[0]).toContain('Rinse red lentils');

    component.searchQuery.set('masoor');
    const searchResults = component.filteredRecipes().map((recipe) => recipe.name);
    expect(searchResults).toContain('Masoor Ki Daal');
    expect(searchResults).toContain('Dal Tadka');
  });
});
