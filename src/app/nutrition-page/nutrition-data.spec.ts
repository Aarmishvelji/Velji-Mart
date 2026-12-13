import { describe, expect, it } from 'vitest';
import {
  calculateNutrition,
  filterNutritionFoods,
  NUTRITION_CATEGORIES,
  NUTRITION_FOODS,
} from './nutrition-data';

describe('nutrition data', () => {
  it('includes all requested nutrition topics and vitamin categories', () => {
    const labels = NUTRITION_CATEGORIES.map((category) => category.label);

    expect(labels).toContain('Proteins');
    expect(labels).toContain('Healthy Fats');
    expect(labels).toContain('Vitamin A');
    expect(labels).toContain('Vitamin B12');
    expect(labels).toContain('Vitamin K');
    expect(labels).toContain('Omega-3 Fatty Acids');
    expect(labels).toContain('Children\'s Nutrition');
    expect(labels).toContain('Energy and Metabolism');
    expect(NUTRITION_CATEGORIES).toHaveLength(42);
  });

  it('provides complete per-100 g macros and notes for every food', () => {
    expect(NUTRITION_FOODS.length).toBeGreaterThanOrEqual(36);
    for (const food of NUTRITION_FOODS) {
      expect(food.serving).toBeTruthy();
      expect(food.benefits).toBeTruthy();
      expect(food.sources).toBeTruthy();
      expect(food.caution).toBeTruthy();
      expect([food.calories, food.protein, food.carbohydrates, food.fat, food.fibre].every(Number.isFinite)).toBe(true);
    }
  });

  it('searches foods by name, nutrient and selected category', () => {
    expect(filterNutritionFoods('guava').map((food) => food.id)).toContain('guava');
    expect(filterNutritionFoods('iron', 'all').some((food) => food.id === 'spinach')).toBe(true);
    expect(filterNutritionFoods('', 'vitamin-c').every((food) => food.categories.includes('vitamin-c'))).toBe(true);
    expect(filterNutritionFoods('no matching food')).toHaveLength(0);
  });

  it('calculates estimated nutrients from gram quantities and ignores invalid entries', () => {
    const totals = calculateNutrition([
      { foodId: 'apple', grams: 50 },
      { foodId: 'yogurt', grams: 100 },
      { foodId: 'unknown', grams: 100 },
      { foodId: 'apple', grams: -20 },
    ]);

    expect(totals.calories).toBeCloseTo(87);
    expect(totals.protein).toBeCloseTo(3.65);
    expect(totals.carbohydrates).toBeCloseTo(11.6);
    expect(totals.fat).toBeCloseTo(3.4);
    expect(totals.fibre).toBeCloseTo(1.2);
  });
});
