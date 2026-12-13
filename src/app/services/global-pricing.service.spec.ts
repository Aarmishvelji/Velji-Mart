import { TestBed } from '@angular/core/testing';
import { GlobalPricingService, PriceProposalInput, PricingActor } from './global-pricing.service';
import { ProductService } from './product.service';

describe('GlobalPricingService', () => {
  let service: GlobalPricingService;
  let products: ProductService;

  const admin: PricingActor = { username: 'admin-user', role: 'admin' };
  const checker: PricingActor = { username: 'finance-user', role: 'finance-manager' };
  const today = (): string => new Date().toISOString().slice(0, 10);
  const dateAfterDays = (days: number): string => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };

  const marketPrice = (
    countryCode: string,
    productId: number,
    sellingPrice: number,
    effectiveDate = today()
  ): PriceProposalInput => ({
    countryCode,
    productId,
    sellingPrice,
    controlType: 'market',
    effectiveDate,
    sourceVerified: false,
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(GlobalPricingService);
    products = TestBed.inject(ProductService);
  });

  afterEach(() => localStorage.clear());

  it('starts with country metadata but no assumed official prices', () => {
    expect(service.countries().map((country) => country.isoCode)).toContain('PK');
    expect(service.priceRecords()).toEqual([]);
  });

  it('keeps prices isolated by country and does not overwrite the catalog price', () => {
    const product = products.allProducts()[0];
    const originalCatalogPrice = product.price;

    for (const [countryCode, price] of [['PK', 100], ['SA', 8]] as const) {
      const proposal = service.createProposals(
        [marketPrice(countryCode, product.id, price)],
        admin
      )[0];
      service.approveProposal(proposal.id, checker);
    }

    expect(service.getRecord('PK', product.id)?.sellingPrice).toBe(100);
    expect(service.getRecord('SA', product.id)?.sellingPrice).toBe(8);
    expect(products.getProductById(product.id)?.price).toBe(originalCatalogPrice);
  });

  it('enforces maker-checker separation and RBAC approval permissions', () => {
    const product = products.allProducts()[0];
    const proposal = service.createProposals(
      [marketPrice('PK', product.id, 100)],
      admin
    )[0];

    expect(() => service.approveProposal(proposal.id, admin))
      .toThrow('Finance approval permission is required.');
    expect(() => service.approveProposal(proposal.id, { username: admin.username, role: 'finance-manager' }))
      .toThrow('cannot approve their own change');
    expect(service.getRecord('PK', product.id)).toBeUndefined();
  });

  it('requires manual verification for regulated prices and enforces the maximum at approval', () => {
    const product = products.allProducts()[0];
    const country = service.countries().find((entry) => entry.id === 'PK')!;
    service.saveCountry({
      ...country,
      authority: 'Test pricing authority',
      officialWebsite: 'https://authority.example.test',
      sourceUrl: 'https://authority.example.test/prices',
      verificationStatus: 'verified',
      applicableCategories: [product.category],
    }, admin);
    const proposal = service.createProposals([{
      countryCode: 'PK',
      productId: product.id,
      sellingPrice: 101,
      governmentPrice: 100,
      maximumPrice: 100,
      controlType: 'maximum',
      reference: 'Test notification',
      sourceUrl: 'https://authority.example.test/prices',
      effectiveDate: today(),
      sourceVerified: true,
    }], admin)[0];

    expect(proposal.sourceVerified).toBe(false);
    expect(() => service.approveProposal(proposal.id, checker))
      .toThrow('source is unverified');
    service.setProposalSourceVerified(proposal.id, true, admin);
    expect(() => service.approveProposal(proposal.id, checker))
      .toThrow('exceeds the applicable maximum');
    expect(service.getRecord('PK', product.id)).toBeUndefined();
  });

  it('rejects duplicate pending price applications but allows a future effective date', () => {
    const product = products.allProducts()[0];
    const input = marketPrice('PK', product.id, 100);
    service.createProposals([input], admin);

    expect(() => service.createProposals([input], admin))
      .toThrow('already pending or approved');
    expect(service.createProposals([
      marketPrice('PK', product.id, 100, dateAfterDays(1)),
    ], admin)).toHaveLength(1);
  });

  it('keeps the approved current country price active until a scheduled change takes effect', () => {
    const product = products.allProducts()[0];
    const current = service.createProposals(
      [marketPrice('PK', product.id, 100)],
      admin
    )[0];
    service.approveProposal(current.id, checker);
    const scheduled = service.createProposals(
      [marketPrice('PK', product.id, 125, dateAfterDays(1))],
      admin
    )[0];
    service.approveProposal(scheduled.id, checker);

    expect(service.getRecord('PK', product.id)?.sellingPrice).toBe(100);
    expect(service.priceRecords().find((record) => record.proposalId === scheduled.id)?.status).toBe('scheduled');
  });
});
