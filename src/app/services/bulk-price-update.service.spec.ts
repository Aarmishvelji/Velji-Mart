import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AuthService } from './auth.service';
import { BulkPriceUpdateService } from './bulk-price-update.service';
import { CartService } from './cart.service';
import { ProductService } from './product.service';
import { PurchaseInventoryService } from './purchase-inventory.service';

describe('BulkPriceUpdateService', () => {
  let service: BulkPriceUpdateService;
  let productService: ProductService;
  let cartService: CartService;
  let purchaseInventoryService: PurchaseInventoryService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    const auth = TestBed.inject(AuthService);
    vi.spyOn(auth, 'getCurrentUser').mockReturnValue({
      username: 'aarmish',
      email: 'aarmish@admin.com',
      role: 'admin',
      fullName: 'Aarmish',
    });
    service = TestBed.inject(BulkPriceUpdateService);
    productService = TestBed.inject(ProductService);
    cartService = TestBed.inject(CartService);
    purchaseInventoryService = TestBed.inject(PurchaseInventoryService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('calculates +10% across all products, preserves IDs/stock/purchase cost, records history, and syncs cart', () => {
    const allBefore = productService.allProducts();
    expect(allBefore.length).toBeGreaterThan(100);

    // Put an item in cart before bulk update to verify live cart/checkout propagation
    const sample = allBefore.find((p) => p.price === 200) ?? allBefore[0];
    const originalStock = sample.stock;
    const originalPrice = sample.price;
    const expectedNewPrice = Math.round(originalPrice * 1.1 * 100) / 100;
    const originalPurchaseCost = purchaseInventoryService
      .getInventoryTable()
      .find((row) => row.productId === sample.id)!.purchaseCost;

    expect(cartService.addToCart(sample, 2)).toBe('Added to cart');
    expect(cartService.readCart()[0].price).toBe(originalPrice);

    const preview = service.buildPreview({
      products: allBefore,
      scope: 'all',
      operation: 'increase-percent',
      value: 10,
      reason: 'Annual +10% inflation update',
    });

    expect(preview.totalSelected).toBe(allBefore.length);
    expect(preview.totalAffected).toBe(allBefore.length);

    // Requires explicit confirmation
    expect(() => service.applyPreview(preview, false)).toThrow('Confirmation is required');

    const history = service.applyPreview(preview, true);
    expect(history).toHaveLength(allBefore.length);

    // Duplicate identical batch is blocked
    expect(() => service.applyPreview(preview, true)).toThrow('Duplicate update blocked');

    const updatedSample = productService.getProductById(sample.id)!;
    expect(updatedSample.id).toBe(sample.id);
    expect(updatedSample.stock).toBe(originalStock);
    expect(updatedSample.price).toBe(expectedNewPrice);

    // Purchase cost remains unchanged when only selling prices update
    const updatedRow = purchaseInventoryService
      .getInventoryTable()
      .find((row) => row.productId === sample.id)!;
    expect(updatedRow.sellingPrice).toBe(expectedNewPrice);
    expect(updatedRow.purchaseCost).toBe(originalPurchaseCost);

    // Cart and checkout subtotal reflect updated selling price
    expect(cartService.readCart()[0].price).toBe(expectedNewPrice);
    expect(cartService.subtotal()).toBe(expectedNewPrice * 2);

    // History captures previous, updated, %, admin username, and reason
    const logEntry = service.history().find((h) => h.productId === sample.id)!;
    expect(logEntry.previousPrice).toBe(originalPrice);
    expect(logEntry.updatedPrice).toBe(expectedNewPrice);
    expect(logEntry.percentageChange).toBe(10);
    expect(logEntry.reason).toBe('Annual +10% inflation update');
    expect(logEntry.adminUsername).toBe('aarmish');
  });

  it('rejects negative or zero resulting prices', () => {
    const sample = productService.allProducts()[0];
    expect(() =>
      service.buildPreview({
        products: [sample],
        scope: 'individual',
        operation: 'decrease-fixed',
        value: sample.price + 50,
        reason: 'Invalid discount test',
      })
    ).toThrow('Negative or zero prices are not allowed');
  });

  it('supports CSV price import matched to existing products without creating duplicates', () => {
    const countBefore = productService.allProducts().length;
    const p1 = productService.allProducts()[0];
    const p2 = productService.allProducts()[1];
    const csv = `productId,newPrice\n${p1.id},${p1.price + 25}\n${p2.id},${p2.price + 30}`;

    const imported = service.parseImportFile('prices.csv', csv);
    const preview = service.buildPreview({
      products: [],
      scope: 'selected',
      operation: 'import',
      value: null,
      reason: 'Imported spreadsheet update',
      importedRows: imported,
    });

    service.applyPreview(preview, true);

    expect(productService.allProducts()).toHaveLength(countBefore);
    expect(productService.getProductById(p1.id)?.price).toBe(p1.price + 25);
    expect(productService.getProductById(p2.id)?.price).toBe(p2.price + 30);
  });
});
