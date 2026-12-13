import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CountryProductPrice, GlobalPricingService, PriceProposal, PriceProposalInput, PricingActor, PricingCountry, RegulationType } from '../services/global-pricing.service';
import { RbacService } from '../services/rbac.service';
import { StoreProduct } from '../services/product.service';

type PricingTab = 'dashboard' | 'countries' | 'prices' | 'bulk' | 'approvals' | 'history';
type BulkMode = 'set' | 'percentage' | 'fixed';

interface PreviewRow {
  product: StoreProduct;
  input: PriceProposalInput;
  oldPrice: number | null;
  difference: number | null;
  differencePercent: number | null;
}

const TABS: Array<{ id: PricingTab; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'countries', label: 'Countries & sources' },
  { id: 'prices', label: 'Product prices' },
  { id: 'bulk', label: 'Bulk update' },
  { id: 'approvals', label: 'Approval center' },
  { id: 'history', label: 'History & audit' },
];

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += character;
    }
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  row.push(cell.trim());
  if (row.some((value) => value !== '')) rows.push(row);
  return rows;
}

@Component({
  selector: 'app-global-pricing',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './global-pricing.html',
  styleUrl: './global-pricing.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobalPricing {
  readonly pricing = inject(GlobalPricingService);
  private readonly auth = inject(AuthService);
  private readonly rbac = inject(RbacService);
  readonly tabs = TABS;
  readonly activeTab = signal<PricingTab>('dashboard');
  readonly selectedCountryCode = signal('PK');
  readonly searchText = signal('');
  readonly categoryFilter = signal('All');
  readonly priceStatusFilter = signal('All');
  readonly regulationFilter = signal('All');
  readonly currencyFilter = signal('All');
  readonly brandFilter = signal('All');
  readonly supplierFilter = signal('All');
  readonly authorityFilter = signal('All');
  readonly effectiveFromFilter = signal('');
  readonly effectiveToFilter = signal('');
  readonly province = signal('');
  readonly city = signal('');
  readonly currentPage = signal(1);
  readonly pageSize = 25;
  readonly selectedProductIds = signal<number[]>([]);
  readonly previewRows = signal<PreviewRow[]>([]);
  readonly bulkMode = signal<BulkMode>('set');
  readonly bulkValue = signal<number | null>(null);
  readonly effectiveDate = signal(this.today());
  readonly announcedAt = signal(this.today());
  readonly expiryDate = signal('');
  readonly importMessage = signal('');
  readonly noticeReference = signal('');
  readonly sourceUrl = signal('');
  readonly controlType = signal<RegulationType>('market');
  readonly governmentPrice = signal<number | null>(null);
  readonly minimumPrice = signal<number | null>(null);
  readonly maximumPrice = signal<number | null>(null);
  readonly sourceVerified = signal(false);
  readonly notificationName = signal<string | null>(null);
  readonly notificationDataUrl = signal<string | null>(null);
  readonly rejectReasons = signal<Record<string, string>>({});
  readonly message = signal('');
  readonly error = signal('');
  readonly countryDialogOpen = signal(false);
  countryForm = this.emptyCountry();
  readonly editingCountry = signal(false);

  readonly currentUser = computed(() => this.auth.currentUser());
  readonly currentCountry = computed(() =>
    this.pricing.countries().find((country) => country.id === this.selectedCountryCode()) ??
    this.pricing.countries()[0]
  );
  readonly canManage = computed(() => {
    const role = this.currentUser()?.role;
    return !!role && (
      this.rbac.hasPermission(role, 'Government Pricing', 'create') ||
      this.rbac.hasPermission(role, 'Government Pricing', 'update')
    );
  });
  readonly canApprove = computed(() => {
    const role = this.currentUser()?.role;
    return !!role && ['finance-manager', 'cfo', 'super-admin'].includes(role) &&
      this.rbac.hasPermission(role, 'Government Pricing', 'approve');
  });
  readonly categories = computed(() =>
    [...new Set(this.pricing.getProducts().map((product) => product.category))].sort()
  );
  readonly brands = computed(() =>
    [...new Set(this.pricing.getProducts().map((product) => product.brand?.trim()).filter((value): value is string => !!value))].sort()
  );
  readonly suppliers = computed(() =>
    [...new Set(this.pricing.getProducts().map((product) => product.supplierInfo?.trim()).filter((value): value is string => !!value))].sort()
  );
  readonly filteredProducts = computed(() => {
    const country = this.selectedCountryCode();
    const query = this.searchText().trim().toLowerCase();
    const province = this.province().trim().toLowerCase();
    const city = this.city().trim().toLowerCase();
    return this.pricing.getProducts().filter((product) => {
      const record = this.pricing.getRecord(country, product.id, this.province(), this.city());
      const searchFields = [product.name, product.category, product.brand ?? '', product.sku ?? '', product.barcode ?? '', product.supplierInfo ?? '', record?.reference ?? '', record?.sourceUrl ?? ''];
      const matchesQuery = !query || searchFields.join(' ').toLowerCase().includes(query);
      const matchesCategory = this.categoryFilter() === 'All' || product.category === this.categoryFilter();
      const matchesBrand = this.brandFilter() === 'All' || product.brand === this.brandFilter();
      const matchesSupplier = this.supplierFilter() === 'All' || product.supplierInfo === this.supplierFilter();
      const matchesAuthority = this.authorityFilter() === 'All' || this.currentCountry()?.authority === this.authorityFilter();
      const selectedStatus = this.priceStatusFilter();
      const status = !record ? 'unverified'
        : record.expiryDate && record.expiryDate < this.today() ? 'expired'
          : record.status;
      const matchesStatus = selectedStatus === 'All' ||
        (selectedStatus === 'market' ? record?.controlType === 'market' : status === selectedStatus);
      const matchesRegulation = this.regulationFilter() === 'All' || (record?.controlType ?? 'unconfigured') === this.regulationFilter();
      const matchesCurrency = this.currencyFilter() === 'All' || (record?.currency ?? this.currentCountry()?.currency) === this.currencyFilter();
      const matchesFrom = !this.effectiveFromFilter() || (!!record?.effectiveDate && record.effectiveDate >= this.effectiveFromFilter());
      const matchesTo = !this.effectiveToFilter() || (!!record?.effectiveDate && record.effectiveDate <= this.effectiveToFilter());
      const matchesLocation = !record || (
        record.province.toLowerCase() === province && record.city.toLowerCase() === city
      );
      return matchesQuery && matchesCategory && matchesBrand && matchesSupplier && matchesAuthority &&
        matchesStatus && matchesRegulation && matchesCurrency && matchesFrom && matchesTo && matchesLocation;
    });
  });
  readonly productRows = computed(() => this.filteredProducts().map((product) => ({
    product,
    record: this.pricing.getRecord(this.selectedCountryCode(), product.id, this.province(), this.city()),
  })));
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.productRows().length / this.pageSize)));
  readonly displayPage = computed(() => Math.min(this.currentPage(), this.totalPages()));
  readonly displayFrom = computed(() => this.productRows().length ? (this.displayPage() - 1) * this.pageSize + 1 : 0);
  readonly displayTo = computed(() => Math.min(this.displayPage() * this.pageSize, this.productRows().length));
  readonly paginatedRows = computed(() => {
    const start = (this.displayPage() - 1) * this.pageSize;
    return this.productRows().slice(start, start + this.pageSize);
  });
  readonly pendingProposals = computed(() =>
    this.pricing.proposals().filter((proposal) => proposal.status === 'pending')
  );
  readonly filteredProposals = computed(() => this.pricing.proposals().filter((proposal) =>
    proposal.countryCode === this.selectedCountryCode()
  ));
  readonly stats = computed(() => {
    const records = this.pricing.getCurrentRecords();
    const proposals = this.pricing.proposals();
    const configured = this.pricing.countries().filter((country) => country.authority && country.sourceUrl);
    const today = this.today();
    return {
      countries: configured.length,
      regulatedProducts: records.filter((record) => ['maximum', 'minimum', 'fixed', 'controlled'].includes(record.controlType) && record.status === 'approved').length,
      officialRecords: records.filter((record) => ['approved', 'scheduled'].includes(record.status) && record.reference).length,
      pending: proposals.filter((proposal) => proposal.status === 'pending').length,
      approved: proposals.filter((proposal) => proposal.status === 'approved').length,
      rejected: proposals.filter((proposal) => proposal.status === 'rejected').length,
      expired: records.filter((record) => !!record.expiryDate && record.expiryDate < today).length,
      review: this.pricing.getProducts().length * this.pricing.countries().length - records.length,
      scheduled: records.filter((record) => record.status === 'scheduled').length,
    };
  });
  readonly countryBars = computed(() => this.groupCounts(
    this.pricing.auditEntries().filter((entry) => entry.action === 'approved'),
    (entry) => this.pricing.countries().find((country) => country.id === entry.countryCode)?.name ?? entry.countryCode
  ));
  readonly categoryBars = computed(() => this.groupCounts(
    this.pricing.auditEntries().filter((entry) => entry.action === 'approved'),
    (entry) => this.pricing.getProduct(entry.productId)?.category ?? 'Other'
  ));
  readonly monthlyBars = computed(() => {
    const months: Array<{ label: string; count: number }> = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setMonth(date.getMonth() - offset, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.push({
        label: date.toLocaleDateString('en', { month: 'short' }),
        count: this.pricing.auditEntries().filter((entry) =>
          entry.action === 'approved' && entry.createdAt.startsWith(key)
        ).length,
      });
    }
    return months;
  });
  readonly maxMonthlyCount = computed(() => Math.max(1, ...this.monthlyBars().map((entry) => entry.count)));

  selectCountry(code: string): void {
    this.selectedCountryCode.set(code);
    this.selectedProductIds.set([]);
    this.previewRows.set([]);
    this.currentPage.set(1);
  }

  setTab(tab: PricingTab): void {
    this.activeTab.set(tab);
    this.message.set('');
    this.error.set('');
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) this.currentPage.set(page);
  }

  pricingLabel(record: CountryProductPrice | undefined): string {
    if (!record) return 'Price Not Available / Requires Verification';
    if (record.controlType === 'market') return 'Market Price';
    if (['maximum', 'minimum', 'fixed', 'controlled'].includes(record.controlType)) {
      return 'Government Notified Price';
    }
    return 'Unconfigured';
  }

  toggleProduct(productId: number): void {
    this.selectedProductIds.update((ids) =>
      ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]
    );
  }

  selectAllVisible(): void {
    this.selectedProductIds.set(this.filteredProducts().map((product) => product.id));
  }

  clearSelection(): void {
    this.selectedProductIds.set([]);
  }

  previewBulkUpdate(): void {
    this.error.set('');
    this.message.set('');
    try {
      const selected = this.pricing.getProducts().filter((product) => this.selectedProductIds().includes(product.id));
      if (selected.length === 0) throw new Error('Select at least one product before previewing.');
      if (this.bulkValue() === null || !Number.isFinite(this.bulkValue())) throw new Error('Enter a valid adjustment amount.');
      const rows = selected.map((product) => {
        const record = this.pricing.getRecord(this.selectedCountryCode(), product.id, this.province(), this.city());
        let nextPrice: number;
        if (this.bulkMode() === 'set') {
          nextPrice = this.bulkValue()!;
        } else {
          if (record?.sellingPrice === null || record?.sellingPrice === undefined) {
            throw new Error(`${product.name} has no approved price in ${this.selectedCountryCode()}; use Set price or import a country price list.`);
          }
          nextPrice = this.bulkMode() === 'percentage'
            ? record.sellingPrice * (1 + this.bulkValue()! / 100)
            : record.sellingPrice + this.bulkValue()!;
        }
        nextPrice = Math.round(nextPrice * 100) / 100;
        if (nextPrice <= 0) throw new Error(`${product.name} would have a non-positive selling price.`);
        const recordIsRegulated = !!record && ['maximum', 'minimum', 'fixed', 'controlled'].includes(record.controlType);
        const type = recordIsRegulated ? record.controlType : 'market';
        const input: PriceProposalInput = {
          countryCode: this.selectedCountryCode(),
          productId: product.id,
          province: this.province(),
          city: this.city(),
          sellingPrice: nextPrice,
          governmentPrice: record?.governmentPrice ?? null,
          minimumPrice: record?.minimumPrice ?? null,
          maximumPrice: record?.maximumPrice ?? null,
          controlType: type,
          reference: record?.reference ?? '',
          sourceUrl: record?.sourceUrl ?? '',
          announcedAt: record?.announcedAt ?? this.announcedAt(),
          effectiveDate: this.effectiveDate(),
          expiryDate: record?.expiryDate ?? (this.expiryDate() || null),
          sourceVerified: !recordIsRegulated || !!record?.reference,
          documentName: record?.documentName ?? this.notificationName(),
          documentDataUrl: record?.documentDataUrl ?? this.notificationDataUrl(),
          taxRate: record?.taxRate ?? null,
          importDutyRate: record?.importDutyRate ?? null,
          exchangeRateReference: record?.exchangeRateReference ?? '',
        };
        const oldPrice = record?.sellingPrice ?? null;
        const difference = oldPrice === null ? null : Math.round((nextPrice - oldPrice) * 100) / 100;
        return {
          product,
          input,
          oldPrice,
          difference,
          differencePercent: oldPrice && difference !== null ? Math.round((difference / oldPrice) * 10000) / 100 : null,
        };
      });
      this.previewRows.set(rows);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to preview this update.');
    }
  }

  submitPreview(): void {
    this.error.set('');
    try {
      const proposals = this.pricing.createProposals(
        this.previewRows().map((row) => row.input),
        this.actor()
      );
      this.message.set(`${proposals.length} change(s) submitted for independent review. Prices are not published yet.`);
      this.previewRows.set([]);
      this.selectedProductIds.set([]);
      this.activeTab.set('approvals');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to submit proposals.');
    }
  }

  openCountry(country?: PricingCountry): void {
    const value = country ?? this.emptyCountry();
    this.countryForm = { ...value, applicableCategories: [...value.applicableCategories] };
    this.editingCountry.set(!!country);
    this.countryDialogOpen.set(true);
    this.error.set('');
  }

  onCountryDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.error.set('Notification documents must be 2 MB or smaller in the local prototype.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.countryForm = {
        ...this.countryForm,
        documentName: file.name,
        documentDataUrl: typeof reader.result === 'string' ? reader.result : null,
      };
      this.error.set('');
    };
    reader.onerror = () => this.error.set('Unable to read the country notification document.');
    reader.readAsDataURL(file);
  }

  saveCountry(): void {
    this.error.set('');
    try {
      this.pricing.saveCountry(this.countryForm, this.actor());
      this.selectedCountryCode.set(this.countryForm.isoCode.toUpperCase());
      this.countryDialogOpen.set(false);
      this.message.set('Country and regulation settings saved.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to save country settings.');
    }
  }

  async onCsvSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.error.set('');
    try {
      const rows = parseCsv(await file.text());
      const headers = rows.shift()?.map((header) => header.trim().toLowerCase()) ?? [];
      const index = (name: string): number => headers.indexOf(name.toLowerCase());
      const required = ['productid', 'sellingprice', 'controltype', 'effectivedate'];
      const missing = required.filter((header) => index(header) < 0);
      if (missing.length) throw new Error(`CSV is missing required columns: ${missing.join(', ')}.`);
      const imported = rows.map((row, rowIndex): PreviewRow => {
        const cell = (name: string): string => row[index(name)] ?? '';
        const countryCode = cell('countrycode') || this.selectedCountryCode();
        if (countryCode.toUpperCase() !== this.selectedCountryCode()) {
          throw new Error(`CSV row ${rowIndex + 2} targets ${countryCode}, not the selected country ${this.selectedCountryCode()}.`);
        }
        const product = cell('productid')
          ? this.pricing.getProduct(Number(cell('productid')))
          : this.pricing.getProducts().find((entry) => entry.sku?.toLowerCase() === cell('sku').toLowerCase());
        if (!product) throw new Error(`CSV row ${rowIndex + 2} has an unknown productId/SKU.`);
        const numeric = (name: string): number | null => {
          const value = cell(name);
          if (!value) return null;
          const parsed = Number(value);
          if (!Number.isFinite(parsed)) throw new Error(`CSV row ${rowIndex + 2} contains an invalid ${name}.`);
          return parsed;
        };
        const regulation = cell('controltype').toLowerCase() as RegulationType;
        const input: PriceProposalInput = {
          countryCode: this.selectedCountryCode(),
          productId: product.id,
          province: cell('province'),
          city: cell('city'),
          sellingPrice: numeric('sellingprice') ?? Number.NaN,
          governmentPrice: numeric('governmentprice'),
          minimumPrice: numeric('minimumprice'),
          maximumPrice: numeric('maximumprice'),
          controlType: regulation,
          reference: cell('notificationreference') || cell('reference'),
          sourceUrl: cell('sourceurl'),
          announcedAt: cell('announcedat') || null,
          effectiveDate: cell('effectivedate'),
          expiryDate: cell('expirydate') || null,
          sourceVerified: false,
          documentName: this.notificationName(),
          documentDataUrl: this.notificationDataUrl(),
          taxRate: numeric('taxrate'),
          importDutyRate: numeric('importdutyrate'),
          exchangeRateReference: cell('exchangeratereference'),
        };
        const oldPrice = this.pricing.getRecord(countryCode.toUpperCase(), product.id, input.province, input.city)?.sellingPrice ?? null;
        const difference = oldPrice === null ? null : Math.round((input.sellingPrice - oldPrice) * 100) / 100;
        return {
          product,
          input,
          oldPrice,
          difference,
          differencePercent: oldPrice && difference !== null ? Math.round((difference / oldPrice) * 10000) / 100 : null,
        };
      });
      if (imported.length === 0) throw new Error('The CSV has a header row but no price records.');
      this.previewRows.set(imported);
      this.selectedProductIds.set(imported.map((row) => row.product.id));
      this.importMessage.set(`${imported.length} row(s) parsed. Imported prices remain unverified and unpublished until reviewed.`);
      this.activeTab.set('bulk');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to import this CSV file.');
    } finally {
      input.value = '';
    }
  }

  onNotificationSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.error.set('Notification documents must be 2 MB or smaller in the local prototype.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.notificationName.set(file.name);
      this.notificationDataUrl.set(typeof reader.result === 'string' ? reader.result : null);
      this.message.set(`Attached ${file.name} to the next staged price proposal(s).`);
    };
    reader.onerror = () => this.error.set('Unable to read the notification document.');
    reader.readAsDataURL(file);
  }

  verifySource(proposal: PriceProposal, verified: boolean): void {
    this.error.set('');
    try {
      this.pricing.setProposalSourceVerified(proposal.id, verified, this.actor());
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to update verification status.');
    }
  }

  onSourceVerificationChange(proposal: PriceProposal, event: Event): void {
    const input = event.target;
    if (input instanceof HTMLInputElement) this.verifySource(proposal, input.checked);
  }

  approve(proposal: PriceProposal): void {
    this.error.set('');
    try {
      this.pricing.approveProposal(proposal.id, this.actor());
      this.message.set(`Approved price change for ${this.pricing.getProduct(proposal.productId)?.name ?? proposal.productId}.`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to approve this proposal.');
    }
  }

  reject(proposal: PriceProposal): void {
    const reason = this.rejectReasons()[proposal.id]?.trim();
    this.error.set('');
    try {
      this.pricing.rejectProposal(proposal.id, this.actor(), reason ?? '');
      this.message.set('Proposal rejected. Rejection reason recorded.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to reject this proposal.');
    }
  }

  setRejectReason(id: string, reason: string): void {
    this.rejectReasons.update((reasons) => ({ ...reasons, [id]: reason }));
  }

  reverse(proposal: PriceProposal): void {
    this.error.set('');
    try {
      const reversal = this.pricing.proposeReversal(proposal.id, this.actor());
      this.message.set(`Reversal ${reversal.id} proposed for independent approval. No previous record was deleted.`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to propose reversal.');
    }
  }

  downloadCountryCsv(): void {
    const content = this.pricing.exportCountryPrices(this.selectedCountryCode());
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `veljimart-${this.selectedCountryCode().toLowerCase()}-prices.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  priceStatus(productId: number): string {
    const record = this.pricing.getRecord(this.selectedCountryCode(), productId, this.province(), this.city());
    if (!record) return 'Unverified';
    if (record.expiryDate && record.expiryDate < this.today()) return 'Expired';
    return record.status === 'unverified' ? 'Unverified' : record.status;
  }

  formatPrice(value: number | null | undefined, currency = this.currentCountry()?.currency ?? 'PKR'): string {
    if (value === null || value === undefined) return '—';
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
    } catch {
      return `${currency} ${value.toFixed(2)}`;
    }
  }

  differenceClass(value: number | null): string {
    return value === null ? '' : value > 0 ? 'increase' : value < 0 ? 'decrease' : '';
  }

  trackProduct(_index: number, product: StoreProduct): number {
    return product.id;
  }

  trackProposal(_index: number, proposal: PriceProposal): string {
    return proposal.id;
  }

  proposalProductName(proposal: PriceProposal): string {
    return this.pricing.getProduct(proposal.productId)?.name ?? `Product #${proposal.productId}`;
  }

  proposalProductNameForId(productId: number): string {
    return this.pricing.getProduct(productId)?.name ?? `Product #${productId}`;
  }

  countryName(code: string): string {
    return this.pricing.countries().find((country) => country.id === code)?.name ?? code;
  }

  sourceTag(proposal: PriceProposal): string {
    return proposal.controlType === 'market'
      ? 'Market price'
      : proposal.sourceVerified
        ? 'Source manually verified'
        : 'Unverified — Manual Review Required';
  }

  exportTemplate(): void {
    const headers = 'countryCode,productId,province,city,sku,sellingPrice,governmentPrice,minimumPrice,maximumPrice,controlType,notificationReference,sourceUrl,announcedAt,effectiveDate,expiryDate,taxRate,importDutyRate,exchangeRateReference';
    const sample = `${this.selectedCountryCode()},,${this.province()},${this.city()},,,,,,maximum,,,,${this.today()},,,,`;
    const url = URL.createObjectURL(new Blob([`${headers}\r\n${sample}\r\n`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'veljimart-country-price-import-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  private actor(): PricingActor {
    const user = this.auth.getCurrentUser();
    if (!user) throw new Error('Sign in before managing global prices.');
    return { username: user.username, role: user.role };
  }

  private emptyCountry(): PricingCountry {
    return {
      id: '',
      name: '',
      isoCode: '',
      currency: '',
      currencySymbol: '',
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
    };
  }

  private groupCounts<T>(
    entries: T[],
    getKey: (entry: T) => string
  ): Array<{ label: string; count: number; width: number }> {
    const counts = new Map<string, number>();
    for (const entry of entries) counts.set(getKey(entry), (counts.get(getKey(entry)) ?? 0) + 1);
    const values = [...counts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 6);
    const max = Math.max(1, ...values.map((entry) => entry.count));
    return values.map((entry) => ({ ...entry, width: Math.max(5, (entry.count / max) * 100) }));
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
