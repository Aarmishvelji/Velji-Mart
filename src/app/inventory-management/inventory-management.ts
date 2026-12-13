import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService, StoreProduct } from '../services/product.service';
import { PurchaseInventoryService } from '../services/purchase-inventory.service';

interface ProductEditorState {
  id: number | null;
  name: string;
  category: string;
  price: number;
  unit: string;
  stock: number;
  image: string;
  description: string;
  detailedDescription: string;
  ingredients: string;
  cheeseType: string;
  texture: string;
  uses: string;
  milkSource: string;
  countryOfOrigin: string;
  availableWeights: string;
  sku: string;
  barcode: string;
  manufacturingDate: string;
  expiryDate: string;
  storageInstructions: string;
  supplierInfo: string;
  allergenInfo: string;
}

@Component({
  selector: 'app-inventory-management',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inventory-management.html',
  styleUrl: './inventory-management.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryManagement implements OnInit {
  private readonly purchaseInventoryService = inject(PurchaseInventoryService);
  private readonly productService = inject(ProductService);

  summary = this.purchaseInventoryService.getInventorySummary();
  products = this.purchaseInventoryService.getInventoryTable();
  searchTerm = '';
  selectedCategory = 'All';
  selectedSupplier = 'All';
  selectedStatus = 'All';
  sortField: 'name' | 'stock' | 'price' = 'name';
  categories: string[] = [];
  suppliers: string[] = [];
  isProductFormOpen = false;
  productFormMessage = '';
  productForm: ProductEditorState = this.emptyProductForm();

  ngOnInit(): void {
    this.categories = ['All', ...this.productService.getCategories()];
    this.suppliers = ['All', ...new Set(this.products.map((product) => product.supplier))];
    this.refresh();
  }

  refresh(): void {
    let rows = this.purchaseInventoryService.getInventoryTable();

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.trim().toLowerCase();
      rows = rows.filter((product) => product.name.toLowerCase().includes(term) || product.sku.toLowerCase().includes(term));
    }

    if (this.selectedCategory !== 'All') {
      rows = rows.filter((product) => product.category === this.selectedCategory);
    }

    if (this.selectedSupplier !== 'All') {
      rows = rows.filter((product) => product.supplier === this.selectedSupplier);
    }

    if (this.selectedStatus !== 'All') {
      rows = rows.filter((product) => product.stockStatus === this.selectedStatus);
    }

    rows = rows.sort((a, b) => {
      if (this.sortField === 'stock') {
        return b.availableQuantity - a.availableQuantity;
      }
      if (this.sortField === 'price') {
        return b.sellingPrice - a.sellingPrice;
      }
      return a.name.localeCompare(b.name);
    });

    this.products = rows;
  }

  formatCurrency(value: number): string {
    return 'PKR ' + value.toLocaleString('en-PK');
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Low Stock':
        return 'low';
      case 'Out of Stock':
        return 'out';
      default:
        return 'in';
    }
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target && target.src !== 'assets/images/velji-mart-icon.svg') {
      target.src = 'assets/images/velji-mart-icon.svg';
    }
  }

  get summaryData() {
    return this.purchaseInventoryService.getInventorySummary();
  }

  startNewProduct(): void {
    this.productForm = this.emptyProductForm();
    this.productForm.category = this.productService.getCategories()[0] ?? 'Fruits';
    this.productFormMessage = '';
    this.isProductFormOpen = true;
  }

  editProduct(productId: number): void {
    const product = this.productService.getProductById(productId);
    if (!product) {
      this.productFormMessage = 'The selected product could not be found.';
      return;
    }

    this.productForm = this.toEditorState(product);
    this.productFormMessage = '';
    this.isProductFormOpen = true;
  }

  cancelProductEdit(): void {
    this.isProductFormOpen = false;
    this.productFormMessage = '';
  }

  saveProduct(): void {
    const form = this.productForm;
    if (!form.name.trim() || !form.description.trim() || !form.ingredients.trim() ||
        form.price <= 0 || form.price > 500 || form.stock < 0 || !form.unit.trim()) {
      this.productFormMessage = 'Enter a name, description, ingredients, unit, a price from PKR 1–500, and a non-negative stock quantity.';
      return;
    }

    const product: Omit<StoreProduct, 'id'> = {
      name: form.name.trim(),
      slug: form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: form.category,
      price: Number(form.price),
      unit: form.unit.trim(),
      stock: Number(form.stock),
      image: form.image.trim() || this.productService.DEFAULT_PLACEHOLDER,
      description: form.description.trim(),
      detailedDescription: form.detailedDescription.trim() || undefined,
      ingredients: form.ingredients.trim(),
      cheeseType: form.cheeseType.trim() || undefined,
      texture: form.texture.trim() || undefined,
      uses: form.uses.split(',').map((use) => use.trim()).filter(Boolean),
      milkSource: form.milkSource.trim() || undefined,
      countryOfOrigin: form.countryOfOrigin.trim() || undefined,
      availableWeights: form.availableWeights.split(',').map((weight) => weight.trim()).filter(Boolean),
      sku: form.sku.trim() || undefined,
      barcode: form.barcode.trim() || undefined,
      manufacturingDate: form.manufacturingDate || undefined,
      expiryDate: form.expiryDate || undefined,
      storageInstructions: form.storageInstructions.trim() || undefined,
      supplierInfo: form.supplierInfo.trim() || undefined,
      allergenInfo: form.allergenInfo.trim() || undefined,
      status: this.productService.getStockStatus(Number(form.stock)),
    };

    if (form.id === null) {
      const created = this.productService.addProduct(product);
      this.productFormMessage = `${created.name} added to the catalogue.`;
    } else {
      this.productService.updateProduct(form.id, product);
      this.productFormMessage = `${form.name.trim()} updated.`;
    }

    this.isProductFormOpen = false;
    this.refresh();
    this.summary = this.purchaseInventoryService.getInventorySummary();
  }

  private emptyProductForm(): ProductEditorState {
    return {
      id: null,
      name: '',
      category: this.productService.getCategories()[0] ?? 'Fruits',
      price: 0,
      unit: '',
      stock: 0,
      image: '',
      description: '',
      detailedDescription: '',
      ingredients: '',
      cheeseType: '',
      texture: '',
      uses: '',
      milkSource: '',
      countryOfOrigin: '',
      availableWeights: '',
      sku: '',
      barcode: '',
      manufacturingDate: '',
      expiryDate: '',
      storageInstructions: '',
      supplierInfo: '',
      allergenInfo: '',
    };
  }

  private toEditorState(product: StoreProduct): ProductEditorState {
    return {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      unit: product.unit,
      stock: product.stock,
      image: product.image,
      description: product.description,
      detailedDescription: product.detailedDescription || '',
      ingredients: product.ingredients,
      cheeseType: product.cheeseType || '',
      texture: product.texture || '',
      uses: product.uses?.join(', ') || '',
      milkSource: product.milkSource || '',
      countryOfOrigin: product.countryOfOrigin || '',
      availableWeights: product.availableWeights?.join(', ') || product.unit,
      sku: product.sku || '',
      barcode: product.barcode || '',
      manufacturingDate: product.manufacturingDate || '',
      expiryDate: product.expiryDate || '',
      storageInstructions: product.storageInstructions || product.storage || '',
      supplierInfo: product.supplierInfo || '',
      allergenInfo: product.allergenInfo || '',
    };
  }
}
