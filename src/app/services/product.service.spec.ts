import { TestBed } from '@angular/core/testing';
import { ProductService } from './product.service';

describe('ProductService package variant stock', () => {
  let service: ProductService;
  const catalogKey = 'velji-natural-products-v11';

  beforeEach(() => {
    localStorage.removeItem(catalogKey);
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductService);
  });

  afterEach(() => {
    localStorage.removeItem(catalogKey);
  });

  it('reduces and restores only the ordered package variant stock', () => {
    const product = service.getProductById(132)!;
    const parentStock = product.stock;
    const smallStock = product.packageVariants!.find((variant) => variant.weight === '500 g')!.stock;
    const largeStock = product.packageVariants!.find((variant) => variant.weight === '2 kg')!.stock;

    expect(
      service.reduceStockForOrder([{ productId: product.id, quantity: 2, selectedWeight: '500 g' }])
    ).toBe(true);

    const reduced = service.getProductById(product.id)!;
    expect(reduced.stock).toBe(parentStock);
    expect(reduced.packageVariants!.find((variant) => variant.weight === '500 g')!.stock).toBe(smallStock - 2);
    expect(reduced.packageVariants!.find((variant) => variant.weight === '2 kg')!.stock).toBe(largeStock);

    service.restoreStockForOrder([{ productId: product.id, quantity: 2, selectedWeight: '500 g' }]);
    expect(service.getProductById(product.id)!.packageVariants!.find((variant) => variant.weight === '500 g')!.stock)
      .toBe(smallStock);
  });

  it('rejects orders exceeding selected variant stock without changing stock', () => {
    const product = service.getProductById(132)!;
    const smallStock = product.packageVariants!.find((variant) => variant.weight === '500 g')!.stock;

    expect(
      service.reduceStockForOrder([
        { productId: product.id, quantity: smallStock + 1, selectedWeight: '500 g' },
      ])
    ).toBe(false);
    expect(
      service.getProductById(product.id)!.packageVariants!.find((variant) => variant.weight === '500 g')!.stock
    ).toBe(smallStock);
  });

  it('excludes general Cheese and Dairy categories from the general catalogue while exposing Sunnah Foods', () => {
    const products = service.allProducts();
    const cheeseNames = ['Parmesan (Parmigiano-Reggiano)', 'Cream Cheese', 'Feta Cheese', 'Gouda Cheese', 'Mozzarella Cheese', 'Cheddar Cheese'];

    expect(service.getCategories()).not.toContain('Cheese');
    expect(service.getCategories()).not.toContain('Dairy Products');
    expect(service.getCategories()).not.toContain('Other Dairy');
    expect(service.getCategories()).toContain('Sunnah Foods & Prophetic Foods');
    expect(products.filter((product) => cheeseNames.includes(product.name))).toHaveLength(0);
  });

  it('drops saved legacy dairy entries without discarding existing non-dairy catalog entries', () => {
    const legacyCatalog = [
      ...service.allProducts(),
      {
        id: 9999,
        name: 'Legacy Milk',
        category: 'Dairy Products',
        price: 150,
        unit: '1 L',
        stock: 10,
        image: '/products/milk.jpg',
        description: 'Legacy dairy',
        ingredients: 'Milk',
      },
    ];
    localStorage.setItem(catalogKey, JSON.stringify(legacyCatalog));

    const migrated = service.allProducts();

    expect(migrated.some((product) => product.id === 9999)).toBe(false);
    expect(migrated.some((product) => product.id === 1)).toBe(true);
  });

  it('adds products through the shared catalog service', () => {
    const created = service.addProduct({
      name: 'Test Sunnah Honey',
      category: 'Sunnah Foods & Prophetic Foods',
      price: 250,
      unit: '100 g',
      stock: 5,
      image: '/products/honey.jpg',
      description: 'Test product',
      ingredients: '100% Natural Honey',
    });

    expect(service.getProductById(created.id)?.name).toBe('Test Sunnah Honey');
    expect(
      service.searchProducts({ category: 'Sunnah Foods & Prophetic Foods', search: 'Test Sunnah Honey' })
    ).toContainEqual(expect.objectContaining({ id: created.id }));
  });

  it('assigns unique, valid image references to all catalog and dairy hub products', () => {
    const dairyHubProducts = [31, 32, 33, 34, 36, 38, 120]
      .map((id) => service.getProductById(id))
      .filter((p): p is NonNullable<typeof p> => !!p);
    const all = [...service.allProducts(), ...dairyHubProducts];
    const images = all.map((p) => p.image);

    expect(dairyHubProducts).toHaveLength(7);
    expect(all.length).toBeGreaterThanOrEqual(200);
    for (const p of all) {
      expect(p.image).toBeTruthy();
      expect(p.image).not.toContain('placeholder');
      expect(p.image).not.toContain('source.unsplash.com');
      expect(p.image.startsWith('http://') || p.image.startsWith('https://') || p.image.startsWith('/IMAGE/')).toBe(true);
    }
    expect(new Set(images).size).toBe(all.length);
  });

  it('removes deleted categories and stale products from OFFICIAL_CATEGORIES and localStorage', () => {
    const deleted = [
      'Tea Bags',
      'Tea Blends',
      'Water',
      'Mango Juice',
      'Coffee',
      'Beverages',
      'Frozen Foods',
      'Frozen Items',
      'Pets',
      'Pet Products',
      'Pet Supplies',
      'Baby Products',
    ];
    for (const cat of deleted) {
      expect(service.OFFICIAL_CATEGORIES).not.toContain(cat);
      expect(service.allProducts().some((p) => p.category === cat)).toBe(false);
    }

    const legacy = [
      ...service.allProducts(),
      {
        id: 9998,
        name: 'Legacy Baby Wipes',
        category: 'Baby Products',
        price: 390,
        unit: '80 pack',
        stock: 10,
        image: '/IMAGE/placeholder.jpg',
        description: 'Legacy baby product',
        ingredients: 'Wipes',
      },
    ];
    localStorage.setItem(catalogKey, JSON.stringify(legacy));
    const cleaned = service.allProducts();
    expect(cleaned.some((p) => p.id === 9998 || p.category === 'Baby Products')).toBe(false);
  });

  it('removes Household and Personal Care products from defaults and saved catalogs', () => {
    const removedCategories = ['Household', 'Personal Care'];
    const removedProducts = [
      { id: 4031, name: 'Dishwashing Liquid', category: 'Household' },
      { id: 4036, name: 'Bath Soap', category: 'Personal Care' },
    ];

    for (const category of removedCategories) {
      expect(service.getCategories()).not.toContain(category);
      expect(service.allProducts().some((product) => product.category === category)).toBe(false);
    }

    const legacy = [
      ...service.allProducts(),
      ...removedProducts.map((product) => ({
        ...product,
        price: 100,
        unit: 'piece',
        stock: 1,
        image: '/IMAGE/removed.jpg',
        description: 'Legacy product',
        ingredients: 'Not applicable',
      })),
    ];
    localStorage.setItem(catalogKey, JSON.stringify(legacy));

    const cleaned = service.allProducts();

    expect(cleaned.some((product) => removedProducts.some((removed) => removed.id === product.id))).toBe(false);
    expect(cleaned.some((product) => removedCategories.includes(product.category))).toBe(false);
    expect(JSON.parse(localStorage.getItem(catalogKey) ?? '[]')).toEqual(cleaned);
  });

  it('renames Unsalted Butter to Desi Makhan with accurate dairy allergen info and image', () => {
    const makhan = service.getProductById(36);
    expect(makhan).toBeDefined();
    expect(makhan?.name).toBe('Desi Makhan');
    expect(makhan?.urduName).toBe('دیسی مکھن');
    expect(makhan?.slug).toBe('desi-makhan');
    expect(makhan?.ingredients).toContain('Lactose');
    expect(makhan?.allergenInfo).toContain('not lactose-free');
    expect(makhan?.image).toContain('Achho_Makan.jpg');
  });

  it('includes all 18 requested Pakistani edible fish species with unique species photos', () => {
    const fishProducts = service.allProducts().filter((p) => p.category === 'Fish and Seafood');
    expect(fishProducts.length).toBe(18);
    const expectedSpecies = [
      'Rohu', 'Catla', 'Mori', 'Mahseer', 'Tilapia', 'Pangasius',
      'Pomfret', 'Surmai', 'Kingfish', 'Tuna', 'Salmon', 'Sardines',
      'Mackerel', 'Hilsa', 'Sole Fish', 'Red Snapper', 'Grouper', 'Barramundi',
    ];
    for (const species of expectedSpecies) {
      const found = fishProducts.find((p) => p.name.includes(species));
      expect(found, `Missing fish species: ${species}`).toBeDefined();
      expect(found?.urduName).toBeTruthy();
      expect(found?.price).toBeGreaterThan(0);
      expect(found?.packageVariants?.length).toBeGreaterThan(0);
      expect(found?.image).toMatch(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//);
    }
    expect(new Set(fishProducts.map((p) => p.image)).size).toBe(18);
    expect(service.searchProducts({ category: 'Fish and Seafood', search: 'روہو', maxPrice: 5000 }).length).toBe(1);
  });
});
