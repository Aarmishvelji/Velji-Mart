import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AttaBakeryService, BakeryRecipe } from '../services/atta-bakery.service';
import { CookingMethods, inferCookingMethods } from '../services/cooking-method';

@Component({
  selector: 'app-atta-bakery',
  imports: [CommonModule, FormsModule],
  templateUrl: './atta-bakery.html',
  styleUrl: './atta-bakery.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttaBakeryComponent {
  readonly svc = inject(AttaBakeryService);

  get searchValue() { return this.svc.search(); }
  set searchValue(v: string) { this.svc.setSearch(v); }

  get activeSection() { return this.svc.section(); }
  set activeSection(v: any) { this.svc.setSection(v); }

  expandedId = signal<number | null>(null);

  toggle(id: number) {
    this.expandedId.update(cur => cur === id ? null : id);
  }

  getCookingMethods(recipe: BakeryRecipe): CookingMethods {
    return recipe.cookingMethods ?? inferCookingMethods(
      recipe.name,
      recipe.section,
      recipe.instructions,
      {
        ovenTemp: recipe.ovenTemp,
        airFryerOption: recipe.airFryerOption,
        cookMinutes: recipe.cookTimeMinutes,
      }
    );
  }
}
