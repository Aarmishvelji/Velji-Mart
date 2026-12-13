import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, OnInit, computed, inject, signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../navbar/navbar';
import { Recipe, RecipeIngredient, RecipeService } from '../services/recipe.service';
import { CookingMethods, inferCookingMethods } from '../services/cooking-method';
import {
  CuisineContinent, GlobalCuisineService, GlobalRecipe
} from '../services/global-cuisine.service';
import { StoreProduct } from '../services/product.service';

interface CuisinePageIngredient {
  name: string;
  quantityText: string;
  baseAmount?: number;
  unit: string;
  productId?: number;
  substitute?: string;
}

interface CuisinePageRecipeBase {
  id: string;
  name: string;
  localName?: string;
  category: string;
  mealType?: string;
  primaryIngredient: string;
  continent?: CuisineContinent;
  country?: string;
  flag?: string;
  region?: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  ingredients: CuisinePageIngredient[];
  instructions: string[];
  dietary: string[];
  allergens: string[];
  nutrition?: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fiberGrams: number;
    fatsGrams: number;
  };
  tags: string[];
  rating?: number;
  estimatedCostPkr?: number;
  cookingTips?: string;
  alternatives?: string;
}

type CuisinePageRecipe =
  | (CuisinePageRecipeBase & { source: 'global'; sourceRecipe: GlobalRecipe })
  | (CuisinePageRecipeBase & { source: 'traditional'; sourceRecipe: Recipe });

@Component({
  selector: 'app-global-cuisine',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './global-cuisine.html',
  styleUrl: './global-cuisine.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobalCuisineComponent implements OnInit {
  private readonly cuisineService = inject(GlobalCuisineService);
  private readonly recipeService = inject(RecipeService);

  readonly searchQuery = signal('');
  readonly selectedContinent = signal<CuisineContinent | 'All'>('All');
  readonly selectedCategory = signal('All');
  readonly selectedIngredient = signal('All');
  readonly selectedDietary = signal('All');
  readonly selectedDifficulty = signal<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  readonly maxPrepTime = signal(60);
  readonly activeRecipe = signal<CuisinePageRecipe | null>(null);
  readonly customServings = signal(4);
  readonly selectedIngredientIds = signal<number[]>([]);
  readonly savedRecipes = signal<string[]>([]);
  readonly cartMsg = signal('');
  readonly activeTab = signal<'explore' | 'popular' | 'saved'>('explore');

  readonly continents: Array<CuisineContinent | 'All'> = [
    'All', 'Pakistani', 'South Asian', 'Middle Eastern', 'East Asian',
    'Southeast Asian', 'European', 'African', 'American', 'Central Asian',
  ];

  readonly difficulties: Array<'All' | 'Easy' | 'Medium' | 'Hard'> = [
    'All', 'Easy', 'Medium', 'Hard',
  ];

  readonly allRecipes = computed<CuisinePageRecipe[]>(() => [
    ...this.cuisineService.getAll().map((recipe) => this.fromGlobalRecipe(recipe)),
    ...this.recipeService.getAllRecipes().map((recipe) => this.fromTraditionalRecipe(recipe)),
  ]);

  readonly stats = computed(() => ({
    ...this.cuisineService.getCuisineStats(),
    totalRecipes: this.allRecipes().length,
  }));

  readonly allCategories = computed(() => [
    'All',
    ...new Set(
      this.allRecipes().flatMap((recipe) =>
        recipe.mealType ? [recipe.category, recipe.mealType] : [recipe.category]
      )
    ).values(),
  ]);

  readonly allIngredients = computed(() => [
    'All',
    ...new Set(
      this.allRecipes()
        .map((recipe) => recipe.primaryIngredient)
        .filter((ingredient) => ingredient.length > 0)
    ).values(),
  ]);

  readonly dietaryLabels = computed(() => [
    'All',
    ...new Set(this.allRecipes().flatMap((recipe) => recipe.dietary)).values(),
  ]);

  readonly maxTotalMinutes = computed(() =>
    Math.max(60, ...this.allRecipes().map((recipe) => recipe.prepTimeMinutes + recipe.cookTimeMinutes))
  );

  readonly filteredRecipes = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const category = this.selectedCategory();
    const ingredient = this.selectedIngredient().toLowerCase();
    const continent = this.selectedContinent();
    const dietary = this.selectedDietary();
    const difficulty = this.selectedDifficulty();
    const time = this.maxPrepTime();

    return this.allRecipes().filter((recipe) => {
      const matchesCategory =
        category === 'All' || recipe.category === category || recipe.mealType === category;
      const matchesIngredient =
        ingredient === 'all' || recipe.primaryIngredient.toLowerCase() === ingredient;
      const matchesContinent = continent === 'All' || recipe.continent === continent;
      const matchesDietary = dietary === 'All' || recipe.dietary.includes(dietary);
      const matchesDifficulty = difficulty === 'All' || recipe.difficulty === difficulty;
      const matchesTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes <= time;
      const matchesQuery =
        !query ||
        recipe.name.toLowerCase().includes(query) ||
        (recipe.localName?.toLowerCase().includes(query) ?? false) ||
        recipe.description.toLowerCase().includes(query) ||
        recipe.category.toLowerCase().includes(query) ||
        recipe.primaryIngredient.toLowerCase().includes(query) ||
        recipe.country?.toLowerCase().includes(query) ||
        recipe.region?.toLowerCase().includes(query) ||
        recipe.ingredients.some((item) => item.name.toLowerCase().includes(query)) ||
        recipe.dietary.some((label) => label.toLowerCase().includes(query)) ||
        recipe.tags.some((tag) => tag.toLowerCase().includes(query));

      return matchesCategory && matchesIngredient && matchesContinent &&
        matchesDietary && matchesDifficulty && matchesTime && matchesQuery;
    });
  });

  readonly popularRecipes = computed(() =>
    this.allRecipes()
      .filter((recipe) => recipe.rating !== undefined)
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 6)
  );

  readonly savedRecipesList = computed(() =>
    this.allRecipes().filter((recipe) => this.savedRecipes().includes(recipe.id))
  );

  readonly displayedRecipes = computed(() => {
    switch (this.activeTab()) {
      case 'popular':
        return this.popularRecipes();
      case 'saved':
        return this.savedRecipesList();
      default:
        return this.filteredRecipes();
    }
  });

  readonly displayedRecipeGroups = computed(() => {
    const groups = new Map<string, CuisinePageRecipe[]>();
    for (const recipe of this.displayedRecipes()) {
      const group = groups.get(recipe.category) ?? [];
      group.push(recipe);
      groups.set(recipe.category, group);
    }

    return [...groups.entries()]
      .sort(([categoryA], [categoryB]) => categoryA.localeCompare(categoryB))
      .map(([category, recipes]) => ({
        category,
        recipes: recipes.sort((a, b) => a.name.localeCompare(b.name)),
      }));
  });

  ngOnInit(): void {
    const saved = localStorage.getItem('vm_saved_global_recipes');
    if (saved) this.savedRecipes.set(JSON.parse(saved));
    this.maxPrepTime.set(this.maxTotalMinutes());
  }

  openRecipe(recipe: CuisinePageRecipe): void {
    this.activeRecipe.set(recipe);
    this.customServings.set(recipe.servings);
    this.selectedIngredientIds.set(
      recipe.ingredients
        .filter((ingredient) => this.isAvailable(ingredient.productId))
        .map((ingredient) => ingredient.productId)
        .filter((id): id is number => id !== undefined)
    );
    document.body.style.overflow = 'hidden';
  }

  closeRecipe(): void {
    this.activeRecipe.set(null);
    document.body.style.overflow = '';
    this.cartMsg.set('');
  }

  adjustServings(delta: number): void {
    const next = this.customServings() + delta;
    if (next >= 1 && next <= 20) this.customServings.set(next);
  }

  getScaledAmount(ingredient: CuisinePageIngredient, recipe: CuisinePageRecipe): string {
    if (ingredient.baseAmount === undefined || recipe.servings === 0) {
      return ingredient.quantityText;
    }

    const servings = this.customServings();
    if (servings === recipe.servings) return ingredient.quantityText;

    const scaled = Math.round(ingredient.baseAmount * (servings / recipe.servings) * 10) / 10;
    return `${scaled} ${ingredient.unit}`;
  }

  toggleSave(recipe: CuisinePageRecipe): void {
    this.savedRecipes.update((list) => {
      const updated = list.includes(recipe.id)
        ? list.filter((id) => id !== recipe.id)
        : [...list, recipe.id];
      localStorage.setItem('vm_saved_global_recipes', JSON.stringify(updated));
      return updated;
    });
  }

  isSaved(id: string): boolean {
    return this.savedRecipes().includes(id);
  }

  addToCart(recipe: CuisinePageRecipe): void {
    const result = this.recipeService.addRecipeIngredientsToCart(this.toRecipeIngredients(recipe.ingredients));
    this.setCartMessage(result.addedCount, result.unavailableCount);
  }

  addSelectedIngredients(): void {
    const recipe = this.activeRecipe();
    if (!recipe) return;

    const selectedIds = this.selectedIngredientIds();
    if (selectedIds.length === 0) {
      this.cartMsg.set('Select at least one available ingredient to add to your cart.');
      return;
    }

    const result = this.recipeService.addRecipeIngredientsToCart(
      this.toRecipeIngredients(recipe.ingredients),
      true,
      selectedIds
    );
    this.setCartMessage(result.addedCount, result.unavailableCount);
  }

  getAvailableProducts(recipe: CuisinePageRecipe): Array<{ product: StoreProduct }> {
    return recipe.ingredients.flatMap((ingredient) => {
      const product = this.recipeService.getLiveIngredientProduct(ingredient.productId);
      return product ? [{ product }] : [];
    });
  }

  isAvailable(productId?: number): boolean {
    return this.recipeService.isIngredientAvailable(productId);
  }

  toggleIngredientSelection(productId?: number): void {
    if (!productId || !this.isAvailable(productId)) return;
    const current = [...this.selectedIngredientIds()];
    const index = current.indexOf(productId);
    if (index > -1) current.splice(index, 1);
    else current.push(productId);
    this.selectedIngredientIds.set(current);
  }

  isIngredientSelected(productId?: number): boolean {
    return productId !== undefined && this.selectedIngredientIds().includes(productId);
  }

  cookTime(recipe: CuisinePageRecipe): string {
    const total = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
    if (total < 60) return `${total} min`;
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  getCookingMethods(recipe: CuisinePageRecipe): CookingMethods {
    return inferCookingMethods(
      recipe.name,
      recipe.category,
      recipe.instructions,
      { cookMinutes: recipe.cookTimeMinutes }
    );
  }

  difficultyClass(diff?: string): string {
    return { Easy: 'diff-easy', Medium: 'diff-medium', Hard: 'diff-hard' }[diff ?? ''] ?? '';
  }

  setContinent(continent: CuisineContinent | 'All'): void {
    this.selectedContinent.set(continent);
  }

  setDifficulty(difficulty: 'All' | 'Easy' | 'Medium' | 'Hard'): void {
    this.selectedDifficulty.set(difficulty);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedContinent.set('All');
    this.selectedCategory.set('All');
    this.selectedIngredient.set('All');
    this.selectedDietary.set('All');
    this.selectedDifficulty.set('All');
    this.maxPrepTime.set(this.maxTotalMinutes());
  }

  private fromGlobalRecipe(recipe: GlobalRecipe): CuisinePageRecipe {
    return {
      id: recipe.id,
      source: 'global',
      sourceRecipe: recipe,
      name: recipe.name,
      localName: recipe.localName,
      category: recipe.continent,
      primaryIngredient: recipe.ingredients[0]?.name ?? '',
      continent: recipe.continent,
      country: recipe.country,
      flag: recipe.flag,
      region: recipe.region,
      description: recipe.description,
      prepTimeMinutes: recipe.prepTimeMinutes,
      cookTimeMinutes: recipe.cookTimeMinutes,
      servings: recipe.servings,
      difficulty: recipe.difficulty,
      ingredients: recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantityText: [ingredient.quantity, ingredient.unit].filter(Boolean).join(' '),
        unit: ingredient.unit,
        productId: ingredient.productId,
        substitute: ingredient.substitute,
      })),
      instructions: recipe.instructions,
      dietary: recipe.dietary,
      allergens: recipe.allergens,
      nutrition: recipe.nutrition && {
        calories: recipe.nutrition.calories,
        proteinGrams: recipe.nutrition.proteinG,
        carbsGrams: recipe.nutrition.carbsG,
        fiberGrams: recipe.nutrition.fiberG,
        fatsGrams: recipe.nutrition.fatsG,
      },
      tags: recipe.tags,
      rating: recipe.rating,
    };
  }

  private fromTraditionalRecipe(recipe: Recipe): CuisinePageRecipe {
    return {
      id: `recipe-${recipe.id}`,
      source: 'traditional',
      sourceRecipe: recipe,
      name: recipe.title,
      localName: recipe.urduTitle,
      category: recipe.category,
      mealType: recipe.mealType,
      primaryIngredient: recipe.primaryIngredient,
      continent: 'South Asian',
      description: recipe.description,
      prepTimeMinutes: recipe.prepTimeMinutes,
      cookTimeMinutes: recipe.cookTimeMinutes,
      servings: recipe.servings,
      ingredients: recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantityText: ingredient.quantityText,
        baseAmount: ingredient.baseAmount,
        unit: ingredient.unit,
        productId: ingredient.productId,
      })),
      instructions: recipe.instructions,
      dietary: recipe.dietary ?? [],
      allergens: recipe.allergens ?? [],
      nutrition: recipe.nutrition && {
        calories: recipe.nutrition.calories,
        proteinGrams: recipe.nutrition.proteinGrams,
        carbsGrams: recipe.nutrition.carbsGrams,
        fiberGrams: recipe.nutrition.fiberGrams,
        fatsGrams: recipe.nutrition.fatsGrams,
      },
      tags: recipe.dietary ?? [],
      estimatedCostPkr: recipe.estimatedCostPkr,
      cookingTips: recipe.cookingTips,
      alternatives: recipe.alternatives,
    };
  }

  private toRecipeIngredients(ingredients: CuisinePageIngredient[]): RecipeIngredient[] {
    return ingredients.map((ingredient) => ({
      name: ingredient.name,
      quantityText: ingredient.quantityText,
      baseAmount: ingredient.baseAmount ?? 1,
      unit: ingredient.unit,
      productId: ingredient.productId,
    }));
  }

  private setCartMessage(addedCount: number, unavailableCount: number): void {
    if (addedCount > 0) {
      this.cartMsg.set(
        `${addedCount} ingredient(s) added to cart${unavailableCount > 0 ? `; ${unavailableCount} unavailable` : ''}.`
      );
    } else {
      this.cartMsg.set('No matching ingredients could be added to your cart.');
    }
  }
}
