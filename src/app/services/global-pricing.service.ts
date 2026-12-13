import { Injectable, inject, signal } from '@angular/core';
import { ProductService } from './product.service';
import { RbacService } from './rbac.service';

export type RegulationType = 'maximum' | 'minimum' | 'fixed' | 'controlled' | 'market' | 'unconfigured';
export type ProposalStatus = 'pending' | 'approved' | 'rejected';
export type PriceRecordStatus = 'unverified' | 'approved' | 'scheduled' | 'expired' | 'market';
export type SourceVerificationStatus = 'unverified' | 'verified' | 'not-applicable';

export interface PricingCountry {
  id: string;
  name: string;
  isoCode: string;
  currency: string;
  currencySymbol: string;
  authority: string;
  regulatoryDepartment: string;
  officialWebsite: string;
  regulations: string;
  controlType: RegulationType;
  notificationDate: string | null;
  effectiveDate: string | null;
  expiryDate: string | null;
  notificationReference: string;
  sourceUrl: string;
  verificationStatus: SourceVerificationStatus;
  documentName: string | null;
  documentDataUrl: string | null;
  applicableCategories: string[];
  active: boolean;
}

export interface CountryProductPrice {
  countryCode: string;
  productId: number;
  proposalId: string;
  province: string;
  city: string;
  currency: string;
  currencySymbol: string;
  sellingPrice: number | null;
  governmentPrice: number | null;
  minimumPrice: number | null;
  maximumPrice: number | null;
  controlType: RegulationType;
  reference: string;
  sourceUrl: string;
  announcedAt: string | null;
  effectiveDate: string | null;
  expiryDate: string | null;
  status: PriceRecordStatus;
  lastChangedAt: string;
  documentName: string | null;
  documentDataUrl: string | null;
  taxRate: number | null;
  importDutyRate: number | null;
  exchangeRateReference: string;
}

export interface PriceProposalInput {
  countryCode: string;
  productId: number;
  sellingPrice: number;
  governmentPrice?: number | null;
  minimumPrice?: number | null;
  maximumPrice?: number | null;
  controlType: RegulationType;
  reference?: string;
  sourceUrl?: string;
  announcedAt?: string | null;
  effectiveDate: string;
  expiryDate?: string | null;
  sourceVerified: boolean;
  province?: string;
  city?: string;
  documentName?: string | null;
  documentDataUrl?: string | null;
  taxRate?: number | null;
  importDutyRate?: number | null;
  exchangeRateReference?: string;
}

export interface PriceApprovalEvent {
  action: 'approved' | 'rejected';
  actor: string;
  reason: string;
  createdAt: string;
}

export interface PriceProposal extends PriceProposalInput {
  id: string;
  oldSellingPrice: number | null;
  currency: string;
  status: ProposalStatus;
  maker: string;
  checker: string | null;
  createdAt: string;
  approvalHistory: PriceApprovalEvent[];
  reversalOf: string | null;
}

export interface PriceAuditEntry {
  id: string;
  countryCode: string;
  productId: number;
  action: 'proposed' | 'approved' | 'rejected' | 'reversal-proposed' | 'country-updated';
  actor: string;
  oldValue: unknown;
  newValue: unknown;
  createdAt: string;
}

export interface PricingActor {
  username: string;
  role: string;
}

const COUNTRY_KEY = 'veljiMart.globalPricing.countries.v1';
const PRICE_KEY = 'veljiMart.globalPricing.countryPrices.v1';
const PROPOSAL_KEY = 'veljiMart.globalPricing.proposals.v1';
const AUDIT_KEY = 'veljiMart.globalPricing.audit.v1';

const COUNTRY_METADATA: Array<[string, string, string, string]> = [
  ['PK', 'Pakistan', 'PKR', '₨'],
  ['SA', 'Saudi Arabia', 'SAR', 'ر.س'],
  ['AE', 'United Arab Emirates', 'AED', 'د.إ'],
  ['GB', 'United Kingdom', 'GBP', '£'],
  ['US', 'United States', 'USD', '$'],
  ['CN', 'China', 'CNY', '¥'],
  ['TR', 'Turkey', 'TRY', '₺'],
  ['MY', 'Malaysia', 'MYR', 'RM'],
  ['ID', 'Indonesia', 'IDR', 'Rp'],
  ['BD', 'Bangladesh', 'BDT', '৳'],
  ['IN', 'India', 'INR', '₹'],
];

const DEFAULT_COUNTRIES: PricingCountry[] = COUNTRY_METADATA.map(
  ([id, name, currency, currencySymbol]) => ({
    id,
    name,
    isoCode: id,
    currency,
    currencySymbol,
    authority: '',
    regulatoryDepartment: '',
    officialWebsite: '',
    regulations: '',
    controlType: 'unconfigured',
    notificationDate: null,
    effectiveDate: null,
    expiryDate: null,
    notificationReference: '',
    sourceUrl: '',
    verificationStatus: 'unverified',
    documentName: null,
    documentDataUrl: null,
    applicableCategories: [],
    active: true,
  })
);

const REGULATED_TYPES: RegulationType[] = ['maximum', 'minimum', 'fixed', 'controlled'];
const PRICE_MANAGER_ROLES = ['admin', 'super-admin'];
const APPROVER_ROLES = ['finance-manager', 'super-admin', 'cfo'];
function readStorage<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch (error) {
    console.error(`Unable to read global pricing data from local storage (${key}).`, error);
    return fallback;
  }
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

@Injectable({ providedIn: 'root' })
export class GlobalPricingService {
  constructor(private readonly productsService: ProductService) {}
  private readonly rbac = inject(RbacService);

  readonly countries = signal<PricingCountry[]>(readStorage(COUNTRY_KEY, DEFAULT_COUNTRIES));
  readonly priceRecords = signal<CountryProductPrice[]>(readStorage(PRICE_KEY, []));
  readonly proposals = signal<PriceProposal[]>(readStorage(PROPOSAL_KEY, []));
  readonly auditEntries = signal<PriceAuditEntry[]>(readStorage(AUDIT_KEY, []));

  getProducts() {
    return this.productsService.allProducts();
  }

  getProduct(productId: number) {
    return this.productsService.getProductById(productId);
  }

  getRecord(
    countryCode: string,
    productId: number,
    province = '',
    city = ''
  ): CountryProductPrice | undefined {
    const records = this.priceRecords().filter(
      (record) =>
        record.countryCode === countryCode &&
        record.productId === productId &&
        (record.province ?? '').toLowerCase() === province.trim().toLowerCase() &&
        (record.city ?? '').toLowerCase() === city.trim().toLowerCase()
    );
    const today = new Date().toISOString().slice(0, 10);
    const current = records
      .filter((record) =>
        record.effectiveDate !== null &&
        record.effectiveDate <= today &&
        (!record.expiryDate || record.expiryDate >= today) &&
        record.status !== 'unverified'
      )
      .sort((left, right) =>
        (right.effectiveDate ?? '').localeCompare(left.effectiveDate ?? '') ||
        String(right.lastChangedAt).localeCompare(String(left.lastChangedAt))
      )[0];
    if (current) return current.status === 'scheduled' ? { ...current, status: 'approved' } : current;
    const future = records
      .filter((record) => record.effectiveDate !== null && record.effectiveDate > today)
      .sort((left, right) =>
        (left.effectiveDate ?? '').localeCompare(right.effectiveDate ?? '') ||
        String(right.lastChangedAt).localeCompare(String(left.lastChangedAt))
      )[0];
    if (future) return future.status === 'market' ? { ...future, status: 'scheduled' } : future;
    return records
      .filter((record) => !!record.expiryDate && record.expiryDate < today)
      .sort((left, right) =>
        (right.effectiveDate ?? '').localeCompare(left.effectiveDate ?? '') ||
        right.lastChangedAt.localeCompare(left.lastChangedAt)
      )
      .map((record) => ({ ...record, status: 'expired' as const }))[0]
      ?? records.sort((left, right) => String(right.lastChangedAt).localeCompare(String(left.lastChangedAt)))[0];
  }

  getCurrentRecords(countryCode?: string): CountryProductPrice[] {
    const scopes = new Map<string, CountryProductPrice>();
    for (const record of this.priceRecords()) {
      if (countryCode && record.countryCode !== countryCode) continue;
      const key = `${record.countryCode}|${record.productId}|${record.province ?? ''}|${record.city ?? ''}`;
      if (!scopes.has(key)) scopes.set(key, record);
    }
    return [...scopes.values()]
      .map((record) => this.getRecord(
        record.countryCode,
        record.productId,
        record.province ?? '',
        record.city ?? ''
      ))
      .filter((record): record is CountryProductPrice => !!record);
  }

  saveCountry(country: PricingCountry, actor: PricingActor): void {
    if (!this.canManage(actor)) throw new Error('You do not have permission to manage country regulations.');
    const isoCode = country.isoCode.trim().toUpperCase();
    const name = country.name.trim();
    const currency = country.currency.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(isoCode) || !name || !/^[A-Z]{3}$/.test(currency)) {
      throw new Error('Country name, valid ISO-3166 alpha-2 code, and ISO-4217 currency are required.');
    }
    if (country.sourceUrl && !this.isHttpUrl(country.sourceUrl)) {
      throw new Error('Official source URL must use HTTP or HTTPS.');
    }
    if (country.expiryDate && country.effectiveDate && country.expiryDate < country.effectiveDate) {
      throw new Error('Expiry date cannot be earlier than the effective date.');
    }
    if (country.officialWebsite && !this.isHttpUrl(country.officialWebsite)) {
      throw new Error('Government website must use HTTP or HTTPS.');
    }
    if (country.notificationDate && !this.isValidDate(country.notificationDate)) {
      throw new Error('Notification date is invalid.');
    }
    if (country.verificationStatus === 'verified' && (!country.authority.trim() || !country.sourceUrl || !country.officialWebsite)) {
      throw new Error('Manual country verification requires an authority, official website, and official source URL.');
    }
    const updated: PricingCountry = {
      ...country,
      id: isoCode,
      isoCode,
      name,
      currency,
      currencySymbol: country.currencySymbol.trim(),
      applicableCategories: [...new Set(country.applicableCategories)],
    };
    const existing = this.countries().find((item) => item.id === isoCode);
    const next = existing
      ? this.countries().map((item) => item.id === isoCode ? updated : item)
      : [...this.countries(), updated];
    this.countries.set(next);
    this.persist(COUNTRY_KEY, next);
    this.recordAudit({
      countryCode: isoCode,
      productId: 0,
      action: 'country-updated',
      actor: actor.username,
      oldValue: existing ?? null,
      newValue: updated,
    });
  }

  createProposals(inputs: PriceProposalInput[], actor: PricingActor): PriceProposal[] {
    if (!this.canManage(actor)) throw new Error('You do not have permission to propose price changes.');
    if (inputs.length === 0) throw new Error('Select at least one product to propose a change.');
    const countryCodes = new Set(inputs.map((input) => input.countryCode));
    if (countryCodes.size !== 1) throw new Error('A bulk update must target exactly one country.');
    const scopedProducts = new Set(inputs.map((input) =>
      `${input.countryCode}|${input.province?.trim().toLowerCase() ?? ''}|${input.city?.trim().toLowerCase() ?? ''}|${input.productId}`
    ));
    if (scopedProducts.size !== inputs.length) throw new Error('The update contains duplicate product/location rows.');
    const country = this.countries().find((item) => item.id === inputs[0].countryCode);
    if (!country?.active) throw new Error('Select an active, configured country.');

    const prepared = inputs.map((input) => this.prepareProposal(input, country));
    for (const input of prepared) {
      const duplicate = this.proposals().some((proposal) =>
        proposal.countryCode === input.countryCode &&
        proposal.productId === input.productId &&
        (proposal.province ?? '').toLowerCase() === (input.province ?? '').trim().toLowerCase() &&
        (proposal.city ?? '').toLowerCase() === (input.city ?? '').trim().toLowerCase() &&
        (proposal.status === 'pending' || proposal.status === 'approved') &&
        proposal.effectiveDate === input.effectiveDate &&
        proposal.sellingPrice === input.sellingPrice &&
        proposal.reference === (input.reference ?? '') &&
        proposal.announcedAt === (input.announcedAt ?? null) &&
        proposal.governmentPrice === (input.governmentPrice ?? null)
      );
      if (duplicate) throw new Error('This identical country/product price application is already pending or approved.');
    }
    const proposals = prepared.map((input) => {
      const current = this.getRecord(input.countryCode, input.productId, input.province, input.city);
      return {
        ...input,
        id: `GPP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        oldSellingPrice: current?.sellingPrice ?? null,
        currency: country.currency,
        status: 'pending' as const,
        maker: actor.username,
        checker: null,
        createdAt: new Date().toISOString(),
        approvalHistory: [],
        reversalOf: null,
      };
    });
    const next = [...proposals, ...this.proposals()];
    this.proposals.set(next);
    this.persist(PROPOSAL_KEY, next);
    for (const proposal of proposals) {
      this.recordAudit({
        countryCode: proposal.countryCode,
        productId: proposal.productId,
        action: 'proposed',
        actor: actor.username,
        oldValue: proposal.oldSellingPrice,
        newValue: proposal.sellingPrice,
      });
    }
    return proposals;
  }

  approveProposal(id: string, actor: PricingActor): void {
    if (!APPROVER_ROLES.includes(actor.role) || !this.rbac.hasPermission(actor.role, 'Government Pricing', 'approve')) {
      throw new Error('Finance approval permission is required.');
    }
    const proposal = this.proposals().find((item) => item.id === id);
    if (!proposal || proposal.status !== 'pending') throw new Error('This proposal is no longer pending.');
    if (proposal.maker.toLowerCase() === actor.username.toLowerCase()) {
      throw new Error('Maker-checker control: the proposal creator cannot approve their own change.');
    }
    if (REGULATED_TYPES.includes(proposal.controlType) && !proposal.sourceVerified) {
      throw new Error('Official price source is unverified. Complete manual source review before approval.');
    }
    this.validateLimits(proposal);
    const country = this.countries().find((item) => item.id === proposal.countryCode);
    if (!country) throw new Error('Country configuration no longer exists.');
    if (REGULATED_TYPES.includes(proposal.controlType) && country.verificationStatus !== 'verified') {
      throw new Error('Verify the selected country, authority and regulatory source before approving regulated prices.');
    }
    const sameEffectiveDate = this.priceRecords().find((record) =>
      record.countryCode === proposal.countryCode &&
      record.productId === proposal.productId &&
      record.province === (proposal.province ?? '') &&
      record.city === (proposal.city ?? '') &&
      record.effectiveDate === proposal.effectiveDate &&
      record.status !== 'unverified'
    );
    if (sameEffectiveDate && sameEffectiveDate.sellingPrice !== proposal.sellingPrice) {
      throw new Error('Another approved record exists for this product and effective date. Resolve notification precedence before approving.');
    }
    const current: CountryProductPrice = {
      countryCode: proposal.countryCode,
      productId: proposal.productId,
      proposalId: proposal.id,
      province: proposal.province?.trim() ?? '',
      city: proposal.city?.trim() ?? '',
      currency: proposal.currency,
      currencySymbol: country.currencySymbol,
      sellingPrice: proposal.sellingPrice,
      governmentPrice: proposal.governmentPrice ?? null,
      minimumPrice: proposal.minimumPrice ?? null,
      maximumPrice: proposal.maximumPrice ?? null,
      controlType: proposal.controlType,
      reference: proposal.reference ?? '',
      sourceUrl: proposal.sourceUrl ?? '',
      announcedAt: proposal.announcedAt ?? null,
      effectiveDate: proposal.effectiveDate,
      expiryDate: proposal.expiryDate ?? null,
      status: proposal.effectiveDate > this.today()
        ? 'scheduled'
        : proposal.controlType === 'market'
          ? 'market'
          : 'approved',
      lastChangedAt: new Date().toISOString(),
      documentName: proposal.documentName ?? null,
      documentDataUrl: proposal.documentDataUrl ?? null,
      taxRate: proposal.taxRate ?? null,
      importDutyRate: proposal.importDutyRate ?? null,
      exchangeRateReference: proposal.exchangeRateReference ?? '',
    };
    const records = [...this.priceRecords(), current];
    this.priceRecords.set(records);
    this.persist(PRICE_KEY, records);
    this.updateProposal(proposal, {
      status: 'approved',
      checker: actor.username,
      approvalHistory: [...proposal.approvalHistory, {
        action: 'approved',
        actor: actor.username,
        reason: '',
        createdAt: new Date().toISOString(),
      }],
    });
    this.recordAudit({
      countryCode: proposal.countryCode,
      productId: proposal.productId,
      action: 'approved',
      actor: actor.username,
      oldValue: proposal.oldSellingPrice,
      newValue: proposal.sellingPrice,
    });
  }

  rejectProposal(id: string, actor: PricingActor, reason: string): void {
    if (!APPROVER_ROLES.includes(actor.role) || !this.rbac.hasPermission(actor.role, 'Government Pricing', 'approve')) {
      throw new Error('Finance approval permission is required.');
    }
    if (!reason.trim()) throw new Error('Enter a rejection reason.');
    const proposal = this.proposals().find((item) => item.id === id);
    if (!proposal || proposal.status !== 'pending') throw new Error('This proposal is no longer pending.');
    if (proposal.maker.toLowerCase() === actor.username.toLowerCase()) {
      throw new Error('The proposal creator cannot reject their own change.');
    }
    this.updateProposal(proposal, {
      status: 'rejected',
      checker: actor.username,
      approvalHistory: [...proposal.approvalHistory, {
        action: 'rejected',
        actor: actor.username,
        reason: reason.trim(),
        createdAt: new Date().toISOString(),
      }],
    });
    this.recordAudit({
      countryCode: proposal.countryCode,
      productId: proposal.productId,
      action: 'rejected',
      actor: actor.username,
      oldValue: proposal.sellingPrice,
      newValue: reason.trim(),
    });
  }

  proposeReversal(proposalId: string, actor: PricingActor): PriceProposal {
    if (!this.canManage(actor)) throw new Error('You do not have permission to request a reversal.');
    const original = this.proposals().find((item) => item.id === proposalId && item.status === 'approved');
    if (!original) throw new Error('Only approved price changes can be reversed.');
    if (original.oldSellingPrice === null) throw new Error('No previous price exists to restore.');
    const current = this.getRecord(original.countryCode, original.productId, original.province, original.city);
    if (!current) throw new Error('Current country price record is missing.');
    const reversalInput: PriceProposalInput = {
      countryCode: original.countryCode,
      productId: original.productId,
      sellingPrice: original.oldSellingPrice,
      governmentPrice: current.governmentPrice,
      minimumPrice: current.minimumPrice,
      maximumPrice: current.maximumPrice,
      controlType: current.controlType,
      reference: current.reference,
      sourceUrl: current.sourceUrl,
      announcedAt: current.announcedAt,
      effectiveDate: this.today(),
      expiryDate: current.expiryDate,
      sourceVerified: current.controlType === 'market',
      province: current.province,
      city: current.city,
      documentName: current.documentName,
      documentDataUrl: current.documentDataUrl,
    };
    const proposal = this.createProposals([reversalInput], actor)[0];
    const updated = { ...proposal, reversalOf: original.id };
    this.updateProposal(proposal, { reversalOf: original.id });
    this.recordAudit({
      countryCode: original.countryCode,
      productId: original.productId,
      action: 'reversal-proposed',
      actor: actor.username,
      oldValue: current.sellingPrice,
      newValue: original.oldSellingPrice,
    });
    return updated;
  }

  setProposalSourceVerified(id: string, verified: boolean, actor: PricingActor): void {
    if (!this.canManage(actor)) throw new Error('You do not have permission to verify a price source.');
    const proposal = this.proposals().find((item) => item.id === id && item.status === 'pending');
    if (!proposal) throw new Error('Pending proposal not found.');
    if (REGULATED_TYPES.includes(proposal.controlType) && verified) {
      if (!proposal.reference?.trim() || !this.isHttpUrl(proposal.sourceUrl ?? '')) {
        throw new Error('A notification reference and official HTTP(S) source URL are required before verification.');
      }
      const country = this.countries().find((item) => item.id === proposal.countryCode);
      if (!country || country.verificationStatus !== 'verified') {
        throw new Error('Verify the country authority and official source in Country Management first.');
      }
    }
    this.updateProposal(proposal, { sourceVerified: verified });
  }

  exportCountryPrices(countryCode: string): string {
    const rows = this.priceRecords()
      .filter((record) => record.countryCode === countryCode)
      .map((record) => {
        const product = this.getProduct(record.productId);
        return [
          countryCode,
          record.productId,
          record.province ?? '',
          record.city ?? '',
          product?.sku ?? '',
          product?.name ?? '',
          record.currency,
          record.sellingPrice ?? '',
          record.governmentPrice ?? '',
          record.minimumPrice ?? '',
          record.maximumPrice ?? '',
          record.controlType,
          record.reference,
          record.sourceUrl,
          record.effectiveDate ?? '',
          record.expiryDate ?? '',
          record.status,
          record.taxRate ?? '',
          record.importDutyRate ?? '',
          record.exchangeRateReference,
        ].map((value) => this.csvCell(String(value)));
      });
    const headers = ['countryCode', 'productId', 'province', 'city', 'sku', 'productName', 'currency', 'sellingPrice', 'governmentPrice', 'minimumPrice', 'maximumPrice', 'controlType', 'notificationReference', 'sourceUrl', 'effectiveDate', 'expiryDate', 'status', 'taxRate', 'importDutyRate', 'exchangeRateReference'];
    return [headers.map((value) => this.csvCell(value)), ...rows].map((row) => row.join(',')).join('\r\n');
  }

  private prepareProposal(
    input: PriceProposalInput,
    country: PricingCountry
  ): PriceProposalInput {
    const product = this.getProduct(input.productId);
    if (!product) throw new Error(`Product ${input.productId} does not exist in the VeljiMart catalog.`);
    if (input.countryCode !== country.id) throw new Error('Product price country does not match the selected country.');
    const validPrice = (value: number | null | undefined): boolean =>
      value === null || value === undefined || (Number.isFinite(value) && value >= 0);
    if (!Number.isFinite(input.sellingPrice) || roundMoney(input.sellingPrice) <= 0 || !validPrice(input.governmentPrice) || !validPrice(input.minimumPrice) || !validPrice(input.maximumPrice)) {
      throw new Error(`${product.name}: selling price must be positive; government limits must be non-negative.`);
    }
    if (!['maximum', 'minimum', 'fixed', 'controlled', 'market'].includes(input.controlType)) {
      throw new Error(`${product.name}: choose a supported regulation type or explicitly mark it as a market price.`);
    }
    if (!this.isValidDate(input.effectiveDate)) throw new Error(`${product.name}: enter a valid effective date.`);
    if (input.announcedAt && !this.isValidDate(input.announcedAt)) throw new Error(`${product.name}: announcement date is invalid.`);
    if (input.expiryDate && !this.isValidDate(input.expiryDate)) throw new Error(`${product.name}: expiry date is invalid.`);
    if (input.expiryDate && input.expiryDate < input.effectiveDate) throw new Error(`${product.name}: expiry date is before the effective date.`);
    if (country.effectiveDate && input.effectiveDate < country.effectiveDate) {
      throw new Error(`${product.name}: price is outside the configured country regulation effective period.`);
    }
    if (country.expiryDate && input.effectiveDate > country.expiryDate) {
      throw new Error(`${product.name}: price is after the configured country regulation expiry date.`);
    }
    if (input.sourceUrl && !this.isHttpUrl(input.sourceUrl)) throw new Error(`${product.name}: source URL must use HTTP or HTTPS.`);
    for (const [label, rate] of [['tax', input.taxRate], ['import duty', input.importDutyRate]] as const) {
      if (rate != null && (!Number.isFinite(rate) || rate < 0 || rate > 100)) {
        throw new Error(`${product.name}: ${label} rate must be between 0 and 100 percent.`);
      }
    }
    if (REGULATED_TYPES.includes(input.controlType)) {
      const hasApplicableLimit =
        input.controlType === 'maximum'
          ? input.maximumPrice != null || input.governmentPrice != null
          : input.controlType === 'minimum'
            ? input.minimumPrice != null || input.governmentPrice != null
            : input.governmentPrice != null;
      if (!input.reference?.trim() || !input.sourceUrl || !hasApplicableLimit) {
        throw new Error(`${product.name}: regulated prices require a notification reference, source URL, and applicable government limit.`);
      }
      if (!country.applicableCategories.includes(product.category)) {
        throw new Error(`${product.name}: this product category is not covered by the selected country's configured regulation.`);
      }
    } else if (input.governmentPrice != null || input.minimumPrice != null || input.maximumPrice != null) {
      throw new Error(`${product.name}: market prices cannot be combined with government limits.`);
    }
    const minLimit = input.minimumPrice ?? (input.controlType === 'minimum' ? input.governmentPrice : null);
    const maxLimit = input.maximumPrice ?? (input.controlType === 'maximum' ? input.governmentPrice : null);
    if (minLimit !== null && minLimit !== undefined && maxLimit !== null && maxLimit !== undefined && minLimit > maxLimit) {
      throw new Error(`${product.name}: minimum price cannot exceed maximum price.`);
    }
    if (input.controlType === 'fixed' && input.governmentPrice !== input.sellingPrice) {
      throw new Error(`${product.name}: selling price must match the fixed government price.`);
    }
    return {
      ...input,
      province: input.province?.trim() ?? '',
      city: input.city?.trim() ?? '',
      sellingPrice: roundMoney(input.sellingPrice),
      governmentPrice: input.governmentPrice == null ? null : roundMoney(input.governmentPrice),
      minimumPrice: input.minimumPrice == null ? null : roundMoney(input.minimumPrice),
      maximumPrice: input.maximumPrice == null ? null : roundMoney(input.maximumPrice),
      reference: input.reference?.trim() ?? '',
      sourceUrl: input.sourceUrl?.trim() ?? '',
      announcedAt: input.announcedAt || null,
      expiryDate: input.expiryDate || null,
      sourceVerified: REGULATED_TYPES.includes(input.controlType) ? false : input.sourceVerified,
    };
  }

  private validateLimits(proposal: PriceProposal): void {
    const product = this.getProduct(proposal.productId);
    if (!product) throw new Error('The product was removed from the catalog.');
    if (proposal.controlType === 'maximum') {
      const ceiling = proposal.maximumPrice ?? proposal.governmentPrice;
      if (ceiling === null || ceiling === undefined || proposal.sellingPrice > ceiling) {
        throw new Error(`${product.name}: proposed selling price exceeds the applicable maximum.`);
      }
    }
    if (proposal.controlType === 'minimum') {
      const floor = proposal.minimumPrice ?? proposal.governmentPrice;
      if (floor === null || floor === undefined || proposal.sellingPrice < floor) {
        throw new Error(`${product.name}: proposed selling price is below the applicable minimum.`);
      }
    }
    if (proposal.controlType === 'controlled') {
      if (proposal.maximumPrice !== null && proposal.maximumPrice !== undefined && proposal.sellingPrice > proposal.maximumPrice) {
        throw new Error(`${product.name}: proposed price exceeds the controlled maximum.`);
      }
      if (proposal.minimumPrice !== null && proposal.minimumPrice !== undefined && proposal.sellingPrice < proposal.minimumPrice) {
        throw new Error(`${product.name}: proposed price is below the controlled minimum.`);
      }
    }
    if (proposal.controlType === 'fixed' && proposal.sellingPrice !== proposal.governmentPrice) {
      throw new Error(`${product.name}: proposed selling price differs from the fixed government price.`);
    }
    if (proposal.effectiveDate < this.today() && proposal.expiryDate && proposal.expiryDate < this.today()) {
      throw new Error(`${product.name}: this price notification has expired.`);
    }
  }

  private updateProposal(proposal: PriceProposal, patch: Partial<PriceProposal>): void {
    const next = this.proposals().map((item) => item.id === proposal.id ? { ...item, ...patch } : item);
    this.proposals.set(next);
    this.persist(PROPOSAL_KEY, next);
  }

  private recordAudit(entry: Omit<PriceAuditEntry, 'id' | 'createdAt'>): void {
    const next = [{
      ...entry,
      id: `GPA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    }, ...this.auditEntries()];
    this.auditEntries.set(next);
    this.persist(AUDIT_KEY, next);
  }

  private persist<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  private canManage(actor: PricingActor): boolean {
    return PRICE_MANAGER_ROLES.includes(actor.role) &&
      (this.rbac.hasPermission(actor.role, 'Government Pricing', 'create') ||
        this.rbac.hasPermission(actor.role, 'Government Pricing', 'update'));
  }

  private isHttpUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private csvCell(value: string): string {
    return `"${value.replace(/"/g, '""')}"`;
  }
}
