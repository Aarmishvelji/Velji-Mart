import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductService } from '../services/product.service';
import { InventoryManagement } from './inventory-management';

describe('InventoryManagement product editor', () => {
  let fixture: ComponentFixture<InventoryManagement>;
  let component: InventoryManagement;
  let productService: ProductService;

  beforeEach(async () => {
    localStorage.removeItem('velji-natural-products-v11');
    await TestBed.configureTestingModule({
      imports: [InventoryManagement],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(InventoryManagement);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('velji-natural-products-v11');
  });

  it('adds a product to the shared catalog from the admin editor', () => {
    component.startNewProduct();
    Object.assign(component.productForm, {
      name: 'Admin Added Ajwa Dates',
      category: 'Sunnah Foods & Prophetic Foods',
      price: 450,
      unit: '250 g',
      stock: 12,
      description: 'An authentic natural product added by the admin.',
      ingredients: '100% Pure Ajwa Dates.',
    });

    component.saveProduct();

    expect(
      productService.searchProducts({ category: 'Sunnah Foods & Prophetic Foods', search: 'Admin Added Ajwa Dates' })
    ).toHaveLength(1);
    expect(component.productFormMessage).toContain('added to the catalogue');
  });

  it('saves edits to an existing natural product through the shared catalog', () => {
    component.editProduct(1);
    component.productForm.name = 'Red Apple Listing Updated';
    component.productForm.stock = 19;

    component.saveProduct();

    expect(productService.getProductById(1)).toMatchObject({
      name: 'Red Apple Listing Updated',
      category: 'Fruits',
      stock: 19,
    });
  });
});
