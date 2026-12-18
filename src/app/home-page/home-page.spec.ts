import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePage } from './home-page';

describe('HomePage categories', () => {
  it('excludes deleted categories, avoids AI/dummy category images, and includes Fish and Seafood', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });

    const page = TestBed.runInInjectionContext(() => new HomePage());
    const removedCategories = new Set([
      'Tea Bags',
      'Tea Blends',
      'Water',
      'Mango Juice',
      'Coffee',
      'Beverages',
      'Frozen Items',
      'Frozen Foods',
      'Pets',
      'Pet Products',
      'Pet Supplies',
      'Baby Products',
    ]);

    for (const card of page.categories) {
      expect(removedCategories.has(card.category)).toBe(false);
      expect(removedCategories.has(card.title)).toBe(false);
      expect(card.image.trim().length).toBeGreaterThan(0);
      expect(card.image).not.toContain('Gemini_Generated_Image');
    }

    const fishCard = page.categories.find((card) => card.category === 'Fish and Seafood');
    expect(fishCard).toBeDefined();
    expect(fishCard?.title).toBe('Fish & Seafood');
  });
});
