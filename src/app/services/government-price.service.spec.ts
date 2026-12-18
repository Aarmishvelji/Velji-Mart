import { GovernmentPriceProductInput, GovernmentPriceService } from './government-price.service';

describe('GovernmentPriceService', () => {
  let service: GovernmentPriceService;

  const controlledProduct = (
    overrides: Partial<GovernmentPriceProductInput> = {}
  ): GovernmentPriceProductInput => ({
    id: 'essential-1',
    name: 'Wheat Flour (Atta)',
    category: 'Flour / Atta',
    brand: '',
    unit: 'kg',
    pricingType: 'controlled',
    governmentPrice: 120,
    sellingPrice: 115,
    effectiveDate: '2026-01-01',
    reference: 'Official notification 1/2026',
    stock: 10,
    active: true,
    documentName: null,
    documentDataUrl: null,
    ...overrides,
  });

  beforeEach(() => {
    localStorage.removeItem('veljimart-government-price-catalog-v1');
    localStorage.removeItem('veljimart-government-price-cart-v1');
    localStorage.removeItem('veljimart-government-price-orders-v1');
    service = new GovernmentPriceService();
  });

  it('starts essential items without invented prices', () => {
    expect(service.products().length).toBeGreaterThan(0);
    expect(service.products().every((product) =>
      product.pricingType === 'unverified' &&
      product.governmentPrice === null &&
      product.sellingPrice === null
    )).toBe(true);
  });

  it('removes the discontinued household commodity and category from saved catalogs', () => {
    localStorage.setItem(
      'veljimart-government-price-catalog-v1',
      JSON.stringify([
        {
          ...service.products()[0],
          id: 'legacy-household',
          name: 'Dishwashing Bar',
          category: 'Household Essentials',
        },
        service.products()[0],
      ])
    );

    const migrated = new GovernmentPriceService();

    expect(migrated.products().some((product) => product.category === 'Household Essentials')).toBe(false);
    expect(migrated.products().some((product) => product.name === 'Dishwashing Bar')).toBe(false);
    expect(JSON.parse(localStorage.getItem('veljimart-government-price-catalog-v1') ?? '[]')).toEqual(
      migrated.products()
    );
    expect(() =>
      migrated.saveProduct({
        ...service.products()[0],
        name: 'Dishwashing Bar',
        category: 'Household Essentials',
      })
    ).toThrow('This category or product is no longer available.');
  });

  it('rejects controlled selling prices above the notified price', () => {
    expect(() => service.saveProduct(controlledProduct({ sellingPrice: 121 })))
      .toThrow('Selling price must be positive and no higher than the government-notified price.');
  });

  it('keeps the previous notified price and effective date when a price changes', () => {
    service.saveProduct(controlledProduct());
    const updated = service.saveProduct(controlledProduct({
      governmentPrice: 125,
      sellingPrice: 120,
      effectiveDate: '2026-02-01',
      reference: 'Official notification 2/2026',
    }));

    expect(updated.history[0]).toMatchObject({
      pricingType: 'controlled',
      governmentPrice: 120,
      sellingPrice: 115,
      effectiveDate: '2026-01-01',
      reference: 'Official notification 1/2026',
    });
  });

  it('records applicable unit price and notification reference in placed orders', () => {
    const product = service.saveProduct(controlledProduct());
    service.addToCart(product, 2);
    const order = service.placeOrder('Customer', '03000000000', 'Karachi address');

    expect(order.total).toBe(230);
    expect(order.items[0]).toMatchObject({
      name: product.name,
      unit: 'kg',
      quantity: 2,
      unitPrice: 115,
      reference: 'Official notification 1/2026',
      effectiveDate: '2026-01-01',
    });
    expect(service.cart()).toEqual([]);
    expect(service.products().find((item) => item.id === product.id)?.stock).toBe(8);
  });
});
