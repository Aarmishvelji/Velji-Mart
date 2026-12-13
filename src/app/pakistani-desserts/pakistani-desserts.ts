import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PakistaniDessertsService, DessertType } from '../services/pakistani-desserts.service';
import { CookingMethods, inferCookingMethods } from '../services/cooking-method';

@Component({
  selector: 'app-pakistani-desserts',
  imports: [CommonModule, FormsModule],
  templateUrl: './pakistani-desserts.html',
  styleUrl: './pakistani-desserts.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakistaniDessertsComponent {
  readonly svc = inject(PakistaniDessertsService);

  get searchValue() { return this.svc.search(); }
  set searchValue(v: string) { this.svc.setSearch(v); }

  get activeFilter() { return this.svc.filter(); }
  set activeFilter(v: any) { this.svc.setFilter(v); }

  readonly filters: Array<DessertType | 'All'> = ['All', 'Traditional', 'Dairy-Free', 'Reduced-Sugar'];

  expandedDessert = signal<number | null>(null);
  activeVariant = signal<Record<number, number>>({});

  toggleExpand(id: number) {
    this.expandedDessert.update(cur => cur === id ? null : id);
    if (!this.activeVariant()[id]) {
      this.activeVariant.update(m => ({ ...m, [id]: 0 }));
    }
  }

  setVariant(dessertId: number, variantIdx: number) {
    this.activeVariant.update(m => ({ ...m, [dessertId]: variantIdx }));
  }

  getVariantIndex(dessertId: number): number {
    return this.activeVariant()[dessertId] ?? 0;
  }

  getCookingMethods(dessert: { name: string; category: string; cookTimeMinutes: number }, instructions: string[]): CookingMethods {
    return inferCookingMethods(dessert.name, dessert.category, instructions, { cookMinutes: dessert.cookTimeMinutes });
  }
}
