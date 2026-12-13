import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService, StockAuditLog, StoreProduct } from '../services/product.service';

@Component({
  selector: 'app-stock',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './stock.html',
  styleUrl: './stock.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stock {
  private readonly productService = inject(ProductService);

  readonly products = signal<StoreProduct[]>(this.productService.allProducts());
  readonly auditLogs = signal<StockAuditLog[]>(this.productService.getStockAuditLogs());

  readonly activeTab = signal<'inventory' | 'audit'>('inventory');
  readonly searchTerm = signal('');
  readonly selectedCategory = signal('All');
  readonly selectedStatus = signal('All'); // 'All' | 'In Stock' | 'Low Stock' | 'Out of Stock'
  readonly sortField = signal<'name' | 'stock' | 'price'>('stock');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');

  // Modal State
  readonly isModalOpen = signal(false);
  readonly activeProduct = signal<StoreProduct | null>(null);
  readonly modalType = signal<'Stock-In' | 'Stock-Out' | 'Adjustment'>('Stock-In');
  readonly modalQuantity = signal<number>(10);
  readonly modalReason = signal<string>('');
  readonly operatorName = signal<string>('Store Admin');
  readonly feedbackMessage = signal<{ text: string; type: 'success' | 'error' } | null>(null);

  readonly fallbackImage = 'assets/images/velji-mart-icon.svg';

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  readonly categories = computed(() => ['All', ...this.productService.OFFICIAL_CATEGORIES]);

  readonly totalProducts = computed(() => this.products().length);

  readonly totalStockUnits = computed(() =>
    this.products().reduce((sum, p) => sum + (p.stock || 0), 0)
  );

  readonly lowStockCount = computed(() =>
    this.products().filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 10).length
  );

  readonly outOfStockCount = computed(() =>
    this.products().filter((p) => (p.stock || 0) === 0).length
  );

  readonly filteredProducts = computed(() => {
    let list = this.products();
    const query = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory();
    const status = this.selectedStatus();

    if (query) {
      list = list.filter((p) => {
        const sku = `VM-${p.id.toString().padStart(4, '0')}`.toLowerCase();
        return p.name.toLowerCase().includes(query) || sku.includes(query) || p.category.toLowerCase().includes(query);
      });
    }

    if (cat !== 'All') {
      list = list.filter((p) => p.category === cat);
    }

    if (status !== 'All') {
      list = list.filter((p) => {
        const s = p.stock || 0;
        if (status === 'Out of Stock') return s === 0;
        if (status === 'Low Stock') return s > 0 && s <= 10;
        if (status === 'In Stock') return s > 10;
        return true;
      });
    }

    const field = this.sortField();
    const dir = this.sortDirection();
    return [...list].sort((a, b) => {
      let diff = 0;
      if (field === 'stock') diff = (a.stock || 0) - (b.stock || 0);
      else if (field === 'price') diff = a.price - b.price;
      else diff = a.name.localeCompare(b.name);
      return dir === 'asc' ? diff : -diff;
    });
  });

  refreshData(): void {
    this.products.set(this.productService.allProducts());
    this.auditLogs.set(this.productService.getStockAuditLogs());
  }

  setTab(tab: 'inventory' | 'audit'): void {
    this.activeTab.set(tab);
    if (tab === 'audit') {
      this.auditLogs.set(this.productService.getStockAuditLogs());
    }
  }

  getSku(id: number): string {
    return `VM-${id.toString().padStart(4, '0')}`;
  }

  getStockBadgeClass(stock: number): string {
    if (stock <= 0) return 'badge-out';
    if (stock <= 10) return 'badge-low';
    return 'badge-in';
  }

  getStockStatusLabel(stock: number): string {
    if (stock <= 0) return 'Out of Stock';
    if (stock <= 10) return 'Low Stock (' + stock + ')';
    return 'In Stock (' + stock + ')';
  }

  openAdjustModal(product: StoreProduct, type: 'Stock-In' | 'Stock-Out' | 'Adjustment'): void {
    this.activeProduct.set(product);
    this.modalType.set(type);
    this.modalQuantity.set(type === 'Adjustment' ? product.stock : 10);
    this.modalReason.set(
      type === 'Stock-In'
        ? 'Received fresh shipment from Sindh farm'
        : type === 'Stock-Out'
        ? 'Customer order fulfillment or inspection loss'
        : 'Stock count reconciliation'
    );
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.activeProduct.set(null);
  }

  submitAdjustment(): void {
    const prod = this.activeProduct();
    if (!prod) return;

    const type = this.modalType();
    const qty = Math.max(0, Math.floor(this.modalQuantity()));
    const reason = this.modalReason().trim() || 'Manual stock update';
    const user = this.operatorName().trim() || 'Store Admin';

    let delta = 0;
    if (type === 'Stock-In') {
      delta = qty;
    } else if (type === 'Stock-Out') {
      delta = -qty;
    } else {
      // Direct adjustment to set exact count
      delta = qty - (prod.stock || 0);
    }

    const success = this.productService.performStockAdjustment(prod.id, type, delta, reason, user);
    if (success) {
      this.refreshData();
      this.closeModal();
      this.showToast(`Updated stock for "${prod.name}" successfully!`, 'success');
    } else {
      this.showToast('Failed to adjust stock. Please check product details.', 'error');
    }
  }

  quickStockIn(product: StoreProduct, amount: number): void {
    this.productService.performStockAdjustment(
      product.id,
      'Stock-In',
      amount,
      `Quick restock +${amount} units`,
      'Store Admin'
    );
    this.refreshData();
    this.showToast(`Added +${amount} to "${product.name}"!`, 'success');
  }

  quickStockOut(product: StoreProduct, amount: number): void {
    if (product.stock < amount) {
      this.showToast(`Cannot deduct ${amount} units. Current stock is ${product.stock}.`, 'error');
      return;
    }
    this.productService.performStockAdjustment(
      product.id,
      'Stock-Out',
      -amount,
      `Quick reduction -${amount} units`,
      'Store Admin'
    );
    this.refreshData();
    this.showToast(`Deducted -${amount} from "${product.name}"!`, 'success');
  }

  clearAuditLogs(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('velji-stock-audit-logs');
      this.auditLogs.set([]);
      this.showToast('Audit log history cleared.', 'success');
    }
  }

  showToast(text: string, type: 'success' | 'error'): void {
    this.feedbackMessage.set({ text, type });
    setTimeout(() => {
      this.feedbackMessage.set(null);
    }, 3500);
  }

  toggleSort(field: 'name' | 'stock' | 'price'): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }
}

