import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { ProductService, StoreProduct } from '../services/product.service';
import { Recipe, RecipeService } from '../services/recipe.service';
import {
  calculateNutrition,
  DAILY_TIPS,
  HEALTHY_MEAL_SUGGESTIONS,
  NATURAL_FOOD_SWAPS,
  NUTRITION_CATEGORIES,
  NUTRITION_FAQ,
  NUTRITION_FOODS,
  NUTRITION_GLOSSARY,
  filterNutritionFoods,
  NutritionFood,
  NutritionIntakeEntry,
} from './nutrition-data';

@Component({
  selector: 'app-nutrition-page',
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './nutrition-page.html',
  styleUrl: './nutrition-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NutritionPage {
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);
  private readonly recipeService = inject(RecipeService);

  readonly categories = NUTRITION_CATEGORIES;
  readonly dailyTips = DAILY_TIPS;
  readonly mealSuggestions = HEALTHY_MEAL_SUGGESTIONS;
  readonly naturalFoodSwaps = NATURAL_FOOD_SWAPS;
  readonly glossary = NUTRITION_GLOSSARY;
  readonly faq = NUTRITION_FAQ;
  readonly foods = NUTRITION_FOODS;
  private readonly storeProducts = new Map(
    this.foods.map((food) => [
      food.id,
      food.productId ? this.productService.getProductById(food.productId) : undefined,
    ]),
  );

  searchTerm = signal('');
  selectedCategoryId = signal('all');
  selectedFoodId = signal(NUTRITION_FOODS[0].id);
  gramsInput = signal('100');
  intakeEntries = signal<NutritionIntakeEntry[]>([]);
  comparisonIds = signal<string[]>([]);
  comparisonMessage = signal('');
  intakeMessage = signal('');
  cartMessage = signal('');

  readonly selectedCategory = computed(
    () => this.categories.find((category) => category.id === this.selectedCategoryId()) ?? null,
  );

  readonly visibleFoods = computed(() => {
    return filterNutritionFoods(this.searchTerm(), this.selectedCategoryId());
  });

  readonly comparisonFoods = computed(() =>
    this.comparisonIds()
      .map((id) => this.foods.find((food) => food.id === id))
      .filter((food): food is NutritionFood => food !== undefined),
  );

  readonly nutritionTotals = computed(() => calculateNutrition(this.intakeEntries()));

  readonly intakeRows = computed(() =>
    this.intakeEntries()
      .map((entry, index) => ({
        ...entry,
        index,
        food: this.foods.find((food) => food.id === entry.foodId),
      }))
      .filter((entry): entry is typeof entry & { food: NutritionFood } => entry.food !== undefined),
  );

  readonly intakeMicronutrients = computed(() => {
    const rows = this.intakeRows();
    return {
      vitamins: [...new Set(rows.flatMap((entry) => entry.food.vitamins))],
      minerals: [...new Set(rows.flatMap((entry) => entry.food.minerals))],
    };
  });

  readonly relatedRecipes = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const terms = query
      ? [query]
      : this.visibleFoods()
          .slice(0, 4)
          .map((food) => food.name.toLowerCase().split(' ')[0]);
    const recipes = this.recipeService.getAllRecipes();
    const matchingRecipes = recipes.filter((recipe) => this.recipeMatches(recipe, terms));
    const vegetarianRecipes = recipes.filter((recipe) => recipe.dietary?.includes('Vegetarian'));
    return (matchingRecipes.length ? matchingRecipes : vegetarianRecipes).slice(0, 3);
  });

  readonly featuredTip = DAILY_TIPS[0];

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  onCategoryChange(event: Event): void {
    this.selectedCategoryId.set((event.target as HTMLSelectElement).value);
  }

  onFoodChange(event: Event): void {
    this.selectedFoodId.set((event.target as HTMLSelectElement).value);
  }

  onGramsChange(event: Event): void {
    this.gramsInput.set((event.target as HTMLInputElement).value);
  }

  toggleComparison(food: NutritionFood): void {
    const current = this.comparisonIds();
    if (current.includes(food.id)) {
      this.comparisonIds.set(current.filter((id) => id !== food.id));
      this.comparisonMessage.set('');
      return;
    }

    if (current.length === 2) {
      this.comparisonMessage.set('Comparison is limited to two foods. Remove one before adding another.');
      return;
    }

    this.comparisonIds.set([...current, food.id]);
    this.comparisonMessage.set('');
  }

  addIntakeEntry(): void {
    const grams = Number(this.gramsInput());
    if (!Number.isFinite(grams) || grams <= 0) {
      this.intakeMessage.set('Enter a quantity greater than 0 grams.');
      return;
    }

    this.intakeEntries.update((entries) => [...entries, { foodId: this.selectedFoodId(), grams }]);
    this.intakeMessage.set('Food added. Totals are estimates based on the selected amount.');
  }

  removeIntakeEntry(index: number): void {
    this.intakeEntries.update((entries) => entries.filter((_, entryIndex) => entryIndex !== index));
    this.intakeMessage.set('Food removed from the estimate.');
  }

  clearIntake(): void {
    this.intakeEntries.set([]);
    this.intakeMessage.set('Daily estimate cleared.');
  }

  addToCart(food: NutritionFood): void {
    const product = this.getStoreProduct(food);
    if (!product) {
      this.cartMessage.set(`No matching Velji Mart listing is available for ${food.name}. Browse the shop for alternatives.`);
      return;
    }

    const result = this.cartService.addToCart(product, 1);
    this.cartMessage.set(result === 'Added to cart' || result === 'Updated cart'
      ? `${product.name} ${result === 'Added to cart' ? 'added to' : 'updated in'} your cart.`
      : `${product.name}: ${result}.`);
  }

  storeProduct(food: NutritionFood): StoreProduct | undefined {
    return this.getStoreProduct(food);
  }

  categoryLabel(categoryId: string): string {
    return this.categories.find((category) => category.id === categoryId)?.label ?? categoryId;
  }

  formatNumber(value: number, digits = 1): string {
    return new Intl.NumberFormat('en-PK', { maximumFractionDigits: digits }).format(value);
  }

  private getStoreProduct(food: NutritionFood): StoreProduct | undefined {
    return this.storeProducts.get(food.id);
  }

  private recipeMatches(recipe: Recipe, terms: string[]): boolean {
    if (terms.length === 0) {
      return false;
    }
    const searchableText = [
      recipe.title,
      recipe.primaryIngredient,
      recipe.description,
      ...recipe.ingredients.map((ingredient) => ingredient.name),
    ]
      .join(' ')
      .toLowerCase();
    return terms.some((term) => term.length > 2 && searchableText.includes(term));
  }
}
