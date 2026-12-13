import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SunnahRecipesService } from '../services/sunnah-recipes.service';
import { CookingMethods, inferCookingMethods } from '../services/cooking-method';

@Component({
  selector: 'app-sunnah-recipes',
  imports: [CommonModule, FormsModule],
  templateUrl: './sunnah-recipes.html',
  styleUrl: './sunnah-recipes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SunnahRecipesComponent {
  readonly service = inject(SunnahRecipesService);

  get searchValue() { return this.service.search(); }
  set searchValue(val: string) { this.service.setSearch(val); }

  get selectedCategory() { return this.service.selectedCategory(); }
  set selectedCategory(val: any) { this.service.setCategory(val); }

  expandedId: number | null = null;
  toggleExpand(id: number) {
    this.expandedId = this.expandedId === id ? null : id;
  }

  getCookingMethods(recipe: { name: string; category: string; instructions: string[]; cookTimeMinutes: number }): CookingMethods {
    return inferCookingMethods(recipe.name, recipe.category, recipe.instructions, { cookMinutes: recipe.cookTimeMinutes });
  }
}
