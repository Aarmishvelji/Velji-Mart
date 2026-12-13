import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, OnInit,
  computed, inject, signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../navbar/navbar';
import {
  Plant, PlantCategory, PlantDifficulty,
  PlantsService
} from '../services/plants.service';

@Component({
  selector: 'app-plants',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './plants.html',
  styleUrl: './plants.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlantsComponent implements OnInit {
  private readonly plantsService = inject(PlantsService);

  readonly searchQuery        = signal('');
  readonly selectedCategory   = signal<PlantCategory | 'All'>('All');
  readonly selectedDifficulty = signal<PlantDifficulty | 'All'>('All');
  readonly edibleOnly         = signal(false);
  readonly activePlant        = signal<Plant | null>(null);
  readonly cartMsg            = signal('');
  readonly addedIds           = signal<string[]>([]);

  readonly categories: Array<PlantCategory | 'All'> = [
    'All',
    'Indoor Plants', 'Outdoor Plants', 'Edible Plants', 'Fruit Trees',
    'Herbs & Medicinal', 'Cacti & Succulents', 'Flowering Plants',
    'Seeds & Bulbs', 'Growing Supplies',
  ];

  readonly difficulties: Array<PlantDifficulty | 'All'> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  readonly stats = this.plantsService.getStats();
  readonly categoryIcons = this.plantsService.categoryIcons;

  readonly filteredPlants = computed(() => {
    let plants = this.plantsService.getAll();
    const q = this.searchQuery().toLowerCase().trim();
    if (q) plants = this.plantsService.search(q);

    const cat = this.selectedCategory();
    if (cat !== 'All') plants = plants.filter(p => p.category === cat);

    const diff = this.selectedDifficulty();
    if (diff !== 'All') plants = plants.filter(p => p.difficulty === diff);

    if (this.edibleOnly()) plants = plants.filter(p => p.isEdible);

    return plants;
  });

  ngOnInit(): void {}

  openPlant(plant: Plant): void {
    this.activePlant.set(plant);
    document.body.style.overflow = 'hidden';
  }

  closePlant(): void {
    this.activePlant.set(null);
    document.body.style.overflow = '';
    this.cartMsg.set('');
  }

  addToCart(plant: Plant): void {
    const success = this.plantsService.addToCart(plant, 1);
    if (success) {
      this.addedIds.update(ids => [...ids, plant.id]);
      this.cartMsg.set(`✅ ${plant.name} added to cart!`);
      setTimeout(() => {
        this.addedIds.update(ids => ids.filter(id => id !== plant.id));
        this.cartMsg.set('');
      }, 3000);
    } else {
      this.cartMsg.set('⚠️ This item is currently out of stock.');
    }
  }

  isAdded(id: string): boolean {
    return this.addedIds().includes(id);
  }

  difficultyClass(d: string): string {
    return { Beginner: 'diff-easy', Intermediate: 'diff-medium', Advanced: 'diff-hard' }[d] ?? '';
  }

  lightIcon(l: string): string {
    return { 'Full Sun': '☀️', 'Partial Sun': '🌤️', 'Shade': '🌫️', 'Indirect Light': '💡' }[l] ?? '☀️';
  }

  waterIcon(w: string): string {
    return { Low: '💧', Moderate: '💧💧', High: '💧💧💧' }[w] ?? '💧';
  }

  setCategory(c: PlantCategory | 'All'): void { this.selectedCategory.set(c); }
  setDifficulty(d: PlantDifficulty | 'All'): void { this.selectedDifficulty.set(d); }
}
