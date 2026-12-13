import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import {
  BulkPriceOperation,
  BulkPriceScope,
  BulkPriceUpdateService,
  ImportedPriceRow,
  PriceUpdatePreview,
} from '../services/bulk-price-update.service';
import { StoreProduct } from '../services/product.service';
import { SettingsService } from '../services/settings.service';

type ManagementTab = 'global' | 'category' | 'individual' | 'import' | 'history';

@Component({
  selector: 'app-bulk-price-management',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bulk-price-management.html',
  styleUrl: './bulk-price-management.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkPriceManagementComponent {
  readonly priceManager = inject(BulkPriceUpdateService);
  readonly settings = inject(SettingsService);
  private readonly auth = inject(AuthService);

  readonly tabs: Array<{ id: ManagementTab; label: string; icon: string }> = [
    { id: 'global', label: 'Global & Bulk Update', icon: 'bi-sliders' },
    { id: 'category', label: 'Category Update', icon: 'bi-tags-fill' },
    { id: 'individual', label: 'Individual Update', icon: 'bi-pencil-square' },
    { id: 'import', label: 'Excel / CSV Import', icon: 'bi-file-earmark-spreadsheet' },
    { id: 'history', label: 'Price History', icon: 'bi-clock-history' },
  ];

  readonly activeTab = signal<ManagementTab>('global');

  // Filters
  readonly searchText = signal('');
  readonly categoryFilter = signal('All');
  readonly supplierFilter = signal('All');
  readonly countryFilter = signal('All');

  // Selection & Bulk Controls
  readonly selectedIds = signal<number[]>([]);
  readonly operation = signal<BulkPriceOperation>('increase-percent');
  readonly adjustmentValue = signal<number | null>(10);
  readonly reason = signal('');

  // Individual inline edits map (productId -> newPrice)
  readonly individualEdits = signal<Record<number, number | null>>({});

  // Import state
  readonly importedRows = signal<ImportedPriceRow[]>([]);
  readonly importedFileName = signal('');

  // Preview & Confirmation
  readonly preview = signal<PriceUpdatePreview | null>(null);
  readonly confirmationChecked = signal(false);

  // History filter
  readonly historySearch = signal('');

  // Feedback
  readonly statusMessage = signal('');
  readonly errorMessage = signal('');

  readonly currentUser = computed(() => this.auth.getCurrentUser());

  readonly filteredProducts = computed(() => {
    const query = this.searchText().trim().toLowerCase();
    const cat = this.categoryFilter();
    const supplier = this.supplierFilter();
    const country = this.countryFilter();

    return this.priceManager.products().filter((p) => {
      const matchesCat = cat === 'All' || p.category === cat;
      const matchesSupplier = supplier === 'All' || (p.supplierInfo ?? 'Supplier Network') === supplier;
      const matchesCountry =
        country === 'All' ||
        (p.countryOfOrigin ?? 'Pakistan').toLowerCase().includes(country.toLowerCase());
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        (p.sku ?? '').toLowerCase().includes(query) ||
        (p.supplierInfo ?? '').toLowerCase().includes(query);
      return matchesCat && matchesSupplier && matchesCountry && matchesQuery;
    });
  });

  readonly categorySummaries = computed(() => {
    const all = this.priceManager.products();
    return this.priceManager.categories().map((category) => {
      const items = all.filter((p) => p.category === category);
      const prices = items.map((p) => p.price);
      const avg = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;
      return {
        category,
        count: items.length,
        avgPrice: avg,
        minPrice: prices.length ? Math.min(...prices) : 0,
        maxPrice: prices.length ? Math.max(...prices) : 0,
      };
    });
  });

  readonly filteredHistory = computed(() => {
    const q = this.historySearch().trim().toLowerCase();
    const list = this.priceManager.history();
    if (!q) return list;
    return list.filter(
      (entry) =>
        entry.productName.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.adminUsername.toLowerCase().includes(q) ||
        entry.reason.toLowerCase().includes(q) ||
        entry.batchId.toLowerCase().includes(q)
    );
  });

  readonly totalProductsCount = computed(() => this.priceManager.products().length);
  readonly totalSelectedCount = computed(() => this.selectedIds().length);
  readonly allFilteredSelected = computed(() => {
    const visible = this.filteredProducts();
    if (visible.length === 0) return false;
    const selected = new Set(this.selectedIds());
    return visible.every((p) => selected.has(p.id));
  });

  setTab(tab: ManagementTab): void {
    this.activeTab.set(tab);
    this.errorMessage.set('');
    this.statusMessage.set('');
  }

  selectAllProducts(): void {
    this.categoryFilter.set('All');
    this.supplierFilter.set('All');
    this.countryFilter.set('All');
    this.searchText.set('');
    this.selectedIds.set(this.priceManager.products().map((p) => p.id));
    this.preview.set(null);
    this.statusMessage.set(`Selected all ${this.priceManager.products().length} products.`);
    this.errorMessage.set('');
  }

  selectAllFiltered(): void {
    this.selectedIds.set(this.filteredProducts().map((p) => p.id));
    this.preview.set(null);
  }

  clearSelection(): void {
    this.selectedIds.set([]);
    this.preview.set(null);
  }

  toggleProduct(productId: number): void {
    this.selectedIds.update((ids) =>
      ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]
    );
    this.preview.set(null);
  }

  toggleSelectAllVisible(): void {
    if (this.allFilteredSelected()) {
      const visibleSet = new Set(this.filteredProducts().map((p) => p.id));
      this.selectedIds.update((ids) => ids.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...this.selectedIds(), ...this.filteredProducts().map((p) => p.id)]);
      this.selectedIds.set([...merged]);
    }
    this.preview.set(null);
  }

  openCategoryBulk(category: string): void {
    this.categoryFilter.set(category);
    this.supplierFilter.set('All');
    this.countryFilter.set('All');
    this.searchText.set('');
    const ids = this.priceManager
      .products()
      .filter((p) => p.category === category)
      .map((p) => p.id);
    this.selectedIds.set(ids);
    this.preview.set(null);
    this.activeTab.set('global');
    this.statusMessage.set(`Loaded ${ids.length} products in category "${category}".`);
  }

  private detectScope(): BulkPriceScope {
    const total = this.priceManager.products().length;
    if (this.selectedIds().length === total && total > 0) return 'all';
    if (this.categoryFilter() !== 'All') return 'category';
    if (this.supplierFilter() !== 'All') return 'supplier';
    if (this.countryFilter() !== 'All') return 'country';
    return 'selected';
  }

  generateBulkPreview(): void {
    this.errorMessage.set('');
    this.statusMessage.set('');
    this.confirmationChecked.set(false);
    try {
      const selectedSet = new Set(this.selectedIds());
      const targets = this.priceManager.products().filter((p) => selectedSet.has(p.id));
      const result = this.priceManager.buildPreview({
        products: targets,
        scope: this.detectScope(),
        operation: this.operation(),
        value: this.adjustmentValue(),
        reason: this.reason(),
      });
      this.preview.set(result);
    } catch (err) {
      this.preview.set(null);
      this.errorMessage.set(err instanceof Error ? err.message : 'Unable to preview price update.');
    }
  }

  setIndividualEdit(productId: number, raw: string | number): void {
    const value = raw === '' ? null : Number(raw);
    this.individualEdits.update((map) => ({ ...map, [productId]: value }));
  }

  previewIndividualProduct(product: StoreProduct): void {
    this.errorMessage.set('');
    this.statusMessage.set('');
    this.confirmationChecked.set(false);
    const edited = this.individualEdits()[product.id];
    const reasonText = this.reason().trim() || `Individual selling price update for ${product.name}`;
    try {
      if (edited === null || edited === undefined || !Number.isFinite(edited) || edited <= 0) {
        throw new Error(`Enter a valid positive PKR price for "${product.name}".`);
      }
      const result = this.priceManager.buildPreview({
        products: [product],
        scope: 'individual',
        operation: 'set-fixed',
        value: edited,
        reason: reasonText,
      });
      this.preview.set(result);
    } catch (err) {
      this.preview.set(null);
      this.errorMessage.set(err instanceof Error ? err.message : 'Unable to preview individual update.');
    }
  }

  previewAllIndividualEdits(): void {
    this.errorMessage.set('');
    this.statusMessage.set('');
    this.confirmationChecked.set(false);
    const edits = this.individualEdits();
    const importedRows: ImportedPriceRow[] = [];
    for (const [idStr, newPrice] of Object.entries(edits)) {
      if (newPrice !== null && newPrice !== undefined && Number.isFinite(newPrice)) {
        importedRows.push({ productId: Number(idStr), newPrice });
      }
    }
    const reasonText = this.reason().trim() || 'Batch individual selling price adjustments';
    try {
      const result = this.priceManager.buildPreview({
        products: [],
        scope: 'individual',
        operation: 'import',
        value: null,
        reason: reasonText,
        importedRows,
      });
      this.preview.set(result);
    } catch (err) {
      this.preview.set(null);
      this.errorMessage.set(err instanceof Error ? err.message : 'Unable to preview edited prices.');
    }
  }

  onFileSelected(event: Event): void {
    this.errorMessage.set('');
    this.statusMessage.set('');
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.importedFileName.set(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const rows = this.priceManager.parseImportFile(file.name, text);
        this.importedRows.set(rows);
        this.statusMessage.set(`Loaded ${rows.length} price rows from "${file.name}". Click Preview Import to review.`);
      } catch (err) {
        this.importedRows.set([]);
        this.errorMessage.set(err instanceof Error ? err.message : 'Failed to parse uploaded file.');
      }
    };
    reader.readAsText(file);
    input.value = '';
  }

  previewImportedPrices(): void {
    this.errorMessage.set('');
    this.statusMessage.set('');
    this.confirmationChecked.set(false);
    const reasonText = this.reason().trim() || `Imported price sheet (${this.importedFileName() || 'CSV'})`;
    try {
      const result = this.priceManager.buildPreview({
        products: [],
        scope: 'selected',
        operation: 'import',
        value: null,
        reason: reasonText,
        importedRows: this.importedRows(),
      });
      this.preview.set(result);
    } catch (err) {
      this.preview.set(null);
      this.errorMessage.set(err instanceof Error ? err.message : 'Unable to preview imported prices.');
    }
  }

  downloadCsvTemplate(): void {
    const csv = this.priceManager.exportCatalogCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `velji-mart-prices-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  cancelPreview(): void {
    this.preview.set(null);
    this.confirmationChecked.set(false);
  }

  confirmAndApply(): void {
    this.errorMessage.set('');
    this.statusMessage.set('');
    const currentPreview = this.preview();
    if (!currentPreview) return;

    try {
      const applied = this.priceManager.applyPreview(currentPreview, this.confirmationChecked());
      this.statusMessage.set(
        `Updated selling prices for ${applied.length} product(s) (Batch ${applied[0]?.batchId}). Purchase prices and stock quantities were preserved.`
      );
      this.preview.set(null);
      this.confirmationChecked.set(false);
      this.individualEdits.set({});
      this.importedRows.set([]);
    } catch (err) {
      this.errorMessage.set(err instanceof Error ? err.message : 'Failed to apply price updates.');
    }
  }
}
