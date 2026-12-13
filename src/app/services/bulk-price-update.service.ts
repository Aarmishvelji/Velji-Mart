import { Injectable, computed, inject, signal } from '@angular/core';
import { AuditService } from './audit.service';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';
import { ProductService, StoreProduct } from './product.service';
import { PurchaseInventoryService } from './purchase-inventory.service';

export type BulkPriceScope = 'all' | 'category' | 'supplier' | 'country' | 'selected' | 'individual';

export type BulkPriceOperation =
  | 'increase-fixed'
  | 'decrease-fixed'
  | 'increase-percent'
  | 'decrease-percent'
  | 'set-fixed'
  | 'import';

export interface PriceUpdatePreviewRow {
  productId: number;
  productName: string;
  sku: string;
  category: string;
  supplier: string;
  countryOfOrigin: string;
  stock: number;
  oldPrice: number;
  newPrice: number;
  amountChange: number;
  percentageChange: number;
  changed: boolean;
}

export interface PriceUpdatePreview {
  batchSignature: string;
  scope: BulkPriceScope;
  operation: BulkPriceOperation;
  operationValue: number | null;
  reason: string;
  totalSelected: number;
  totalAffected: number;
  unchangedCount: number;
  rows: PriceUpdatePreviewRow[];
}

export interface PriceHistoryEntry {
  id: string;
  batchId: string;
  productId: number;
  productName: string;
  category: string;
  previousPrice: number;
  updatedPrice: number;
  amountChange: number;
  percentageChange: number;
  timestamp: string;
  adminUsername: string;
  reason: string;
  scope: BulkPriceScope;
  operation: BulkPriceOperation;
}

export interface ImportedPriceRow {
  productId?: number;
  sku?: string;
  name?: string;
  newPrice: number;
}

const HISTORY_KEY = 'veljiMart.bulkPriceHistory.v1';
const LAST_BATCH_SIG_KEY = 'veljiMart.bulkPriceLastSignature.v1';

function readHistory(): PriceHistoryEntry[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as PriceHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function roundPkr(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function parseDelimitedRows(text: string, delimiter: ',' | '\t'): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (inQuotes) {
    throw new Error('The uploaded file contains an unclosed quoted field.');
  }
  row.push(cell.trim());
  if (row.some((v) => v !== '')) rows.push(row);
  return rows;
}

@Injectable({ providedIn: 'root' })
export class BulkPriceUpdateService {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly auditService = inject(AuditService);
  private readonly purchaseInventoryService = inject(PurchaseInventoryService);

  readonly history = signal<PriceHistoryEntry[]>(readHistory());
  private lastAppliedSignature =
    typeof localStorage !== 'undefined' ? (localStorage.getItem(LAST_BATCH_SIG_KEY) ?? '') : '';

  readonly catalogRevision = signal(0);

  readonly products = computed(() => {
    this.catalogRevision();
    return this.productService.allProducts();
  });

  readonly categories = computed(() => this.productService.getCategories());

  readonly suppliers = computed(() => {
    const fromProducts = this.products()
      .map((p) => p.supplierInfo?.trim())
      .filter((s): s is string => !!s);
    const fromRegistry = this.purchaseInventoryService.getSuppliers().map((s) => s.name.trim());
    return [...new Set([...fromProducts, ...fromRegistry])].filter(Boolean).sort();
  });

  readonly countries = computed(() => {
    const origins = this.products()
      .map((p) => p.countryOfOrigin?.trim())
      .filter((c): c is string => !!c);
    return [...new Set(['Pakistan', ...origins])].sort();
  });

  buildPreview(params: {
    products: StoreProduct[];
    scope: BulkPriceScope;
    operation: BulkPriceOperation;
    value: number | null;
    reason: string;
    importedRows?: ImportedPriceRow[];
  }): PriceUpdatePreview {
    const { products, scope, operation, value, reason, importedRows } = params;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      throw new Error('Please enter a reason for the price update before previewing.');
    }
    if (products.length === 0 && operation !== 'import') {
      throw new Error('Select at least one product to preview price changes.');
    }

    if (operation !== 'import') {
      if (value === null || !Number.isFinite(value) || value < 0) {
        throw new Error('Enter a valid non-negative number for the price adjustment.');
      }
      if (operation === 'set-fixed' && value <= 0) {
        throw new Error('Fixed selling price must be greater than 0 PKR.');
      }
      if (operation === 'decrease-percent' && value >= 100) {
        throw new Error('Percentage decrease must be less than 100% so prices remain positive.');
      }
      if (value === 0 && operation !== 'set-fixed') {
        throw new Error('Enter a non-zero adjustment value.');
      }
    }

    let rows: PriceUpdatePreviewRow[];
    if (operation === 'import') {
      rows = this.buildImportPreviewRows(importedRows ?? []);
    } else {
      rows = products.map((product) => {
        const nextPrice = this.calculateNewPrice(product.price, operation, value!);
        if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
          throw new Error(
            `Cannot apply update: "${product.name}" (current Rs. ${product.price}) would become Rs. ${nextPrice}. Negative or zero prices are not allowed.`
          );
        }
        return this.toPreviewRow(product, nextPrice);
      });
    }

    const affectedRows = rows.filter((r) => r.changed);
    if (affectedRows.length === 0) {
      throw new Error('No product prices would change with these settings.');
    }

    const batchSignature = this.computeSignature(scope, operation, value, trimmedReason, affectedRows);
    return {
      batchSignature,
      scope,
      operation,
      operationValue: value,
      reason: trimmedReason,
      totalSelected: rows.length,
      totalAffected: affectedRows.length,
      unchangedCount: rows.length - affectedRows.length,
      rows,
    };
  }

  applyPreview(preview: PriceUpdatePreview, confirmed: boolean): PriceHistoryEntry[] {
    if (!confirmed) {
      throw new Error('Confirmation is required before applying bulk price updates.');
    }
    if (preview.rows.length === 0 || preview.totalAffected === 0) {
      throw new Error('There are no price changes to apply.');
    }
    if (preview.batchSignature === this.lastAppliedSignature) {
      throw new Error('Duplicate update blocked: this identical price change batch was just applied.');
    }

    const affectedRows = preview.rows.filter((r) => r.changed);
    for (const row of affectedRows) {
      if (!Number.isFinite(row.newPrice) || row.newPrice <= 0) {
        throw new Error(`Invalid price Rs. ${row.newPrice} for ${row.productName}.`);
      }
    }

    this.productService.bulkUpdatePrices(
      affectedRows.map((row) => ({ productId: row.productId, newPrice: row.newPrice })),
      { preservePurchasePrice: true }
    );
    this.cartService.syncCartPrices();
    this.catalogRevision.update((v) => v + 1);

    const now = new Date().toISOString();
    const batchId = `BPU-${Date.now().toString(36).toUpperCase()}`;
    const adminUsername =
      this.authService.getCurrentUser()?.username?.trim() ||
      this.authService.getUsername()?.trim() ||
      'admin';

    const entries: PriceHistoryEntry[] = affectedRows.map((row, index) => ({
      id: `${batchId}-${index + 1}`,
      batchId,
      productId: row.productId,
      productName: row.productName,
      category: row.category,
      previousPrice: row.oldPrice,
      updatedPrice: row.newPrice,
      amountChange: row.amountChange,
      percentageChange: row.percentageChange,
      timestamp: now,
      adminUsername,
      reason: preview.reason,
      scope: preview.scope,
      operation: preview.operation,
    }));

    const nextHistory = [...entries, ...this.history()];
    this.history.set(nextHistory);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory.slice(0, 2000)));
      localStorage.setItem(LAST_BATCH_SIG_KEY, preview.batchSignature);
    }
    this.lastAppliedSignature = preview.batchSignature;

    this.auditService.record(
      'Update',
      'Global Price Management',
      batchId,
      { affectedProducts: affectedRows.length, scope: preview.scope },
      { operation: preview.operation, value: preview.operationValue, reason: preview.reason }
    );

    return entries;
  }

  parseImportFile(fileName: string, content: string): ImportedPriceRow[] {
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      if (content.startsWith('PK')) {
        throw new Error('Binary .xlsx files cannot be parsed offline without conversion. Please save/export as CSV (.csv) or Excel XML (.xml) from Excel.');
      }
    }

    let grid: string[][];
    if (lower.endsWith('.xml') || content.trimStart().startsWith('<?xml')) {
      grid = this.parseSpreadsheetMl(content);
    } else if (lower.endsWith('.tsv') || (content.includes('\t') && !content.includes(','))) {
      grid = parseDelimitedRows(content, '\t');
    } else {
      grid = parseDelimitedRows(content, ',');
    }

    if (grid.length < 2) {
      throw new Error('The uploaded file must include a header row and at least one product price row.');
    }

    const headers = grid[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const idIdx = headers.findIndex((h) => ['productid', 'id'].includes(h));
    const skuIdx = headers.findIndex((h) => h === 'sku');
    const nameIdx = headers.findIndex((h) => ['productname', 'name', 'product'].includes(h));
    const priceIdx = headers.findIndex((h) => ['newprice', 'price', 'sellingprice', 'updatedprice'].includes(h));

    if (priceIdx === -1) {
      throw new Error('Missing required price column (expected "newPrice", "price", or "sellingPrice").');
    }
    if (idIdx === -1 && skuIdx === -1 && nameIdx === -1) {
      throw new Error('Missing product identifier column (expected "productId", "sku", or "name").');
    }

    const parsed: ImportedPriceRow[] = [];
    for (let i = 1; i < grid.length; i++) {
      const cols = grid[i];
      const rawPrice = (cols[priceIdx] ?? '').replace(/[^0-9.-]/g, '');
      const newPrice = Number(rawPrice);
      if (!Number.isFinite(newPrice) || newPrice <= 0) {
        throw new Error(`Row ${i + 1}: invalid price "${cols[priceIdx] ?? ''}". All prices must be positive.`);
      }
      const productId = idIdx >= 0 && cols[idIdx] ? Number(cols[idIdx]) : undefined;
      parsed.push({
        productId: Number.isFinite(productId) ? productId : undefined,
        sku: skuIdx >= 0 ? cols[skuIdx] : undefined,
        name: nameIdx >= 0 ? cols[nameIdx] : undefined,
        newPrice: roundPkr(newPrice),
      });
    }
    return parsed;
  }

  exportCatalogCsv(): string {
    const header = ['productId', 'sku', 'name', 'category', 'supplier', 'countryOfOrigin', 'stock', 'currentPrice', 'newPrice'];
    const escape = (val: string | number) => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [header.join(',')];
    for (const p of this.products()) {
      lines.push(
        [
          p.id,
          p.sku ?? `VEL-${String(p.id).padStart(4, '0')}`,
          p.name,
          p.category,
          p.supplierInfo ?? 'Supplier Network',
          p.countryOfOrigin ?? 'Pakistan',
          p.stock,
          p.price,
          p.price,
        ]
          .map(escape)
          .join(',')
      );
    }
    return lines.join('\r\n');
  }

  private buildImportPreviewRows(importedRows: ImportedPriceRow[]): PriceUpdatePreviewRow[] {
    if (importedRows.length === 0) {
      throw new Error('Upload a CSV/Excel price list before previewing an import.');
    }
    const catalog = this.products();
    const seenIds = new Set<number>();
    const rows: PriceUpdatePreviewRow[] = [];

    for (const row of importedRows) {
      const match =
        (row.productId ? catalog.find((p) => p.id === row.productId) : undefined) ??
        (row.sku ? catalog.find((p) => (p.sku ?? '').toLowerCase() === row.sku!.trim().toLowerCase()) : undefined) ??
        (row.name ? catalog.find((p) => p.name.toLowerCase() === row.name!.trim().toLowerCase()) : undefined);

      if (!match) {
        throw new Error(
          `Import row could not be matched to an existing product (ID: ${row.productId ?? '—'}, SKU: ${row.sku ?? '—'}, Name: ${row.name ?? '—'}).`
        );
      }
      if (seenIds.has(match.id)) {
        throw new Error(`Duplicate product row in import file for "${match.name}" (ID ${match.id}).`);
      }
      seenIds.add(match.id);
      rows.push(this.toPreviewRow(match, row.newPrice));
    }

    return rows;
  }

  private parseSpreadsheetMl(xmlText: string): string[][] {
    if (typeof DOMParser === 'undefined') {
      throw new Error('XML spreadsheet parsing is unavailable in this environment; please use CSV.');
    }
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const xmlRows = Array.from(doc.getElementsByTagName('Row'));
    return xmlRows
      .map((rowEl) =>
        Array.from(rowEl.getElementsByTagName('Cell')).map((cellEl) => (cellEl.textContent ?? '').trim())
      )
      .filter((r) => r.some((v) => v !== ''));
  }

  private calculateNewPrice(currentPrice: number, operation: BulkPriceOperation, value: number): number {
    switch (operation) {
      case 'increase-fixed':
        return roundPkr(currentPrice + value);
      case 'decrease-fixed':
        return roundPkr(currentPrice - value);
      case 'increase-percent':
        return roundPkr(currentPrice * (1 + value / 100));
      case 'decrease-percent':
        return roundPkr(currentPrice * (1 - value / 100));
      case 'set-fixed':
        return roundPkr(value);
      default:
        return currentPrice;
    }
  }

  private toPreviewRow(product: StoreProduct, nextPrice: number): PriceUpdatePreviewRow {
    const oldPrice = product.price;
    const newPrice = roundPkr(nextPrice);
    const amountChange = roundPkr(newPrice - oldPrice);
    const percentageChange = oldPrice > 0 ? roundPkr((amountChange / oldPrice) * 100) : 0;
    return {
      productId: product.id,
      productName: product.name,
      sku: product.sku || `VEL-${String(product.id).padStart(4, '0')}`,
      category: product.category,
      supplier: product.supplierInfo || 'Supplier Network',
      countryOfOrigin: product.countryOfOrigin || 'Pakistan',
      stock: product.stock,
      oldPrice,
      newPrice,
      amountChange,
      percentageChange,
      changed: newPrice !== oldPrice,
    };
  }

  private computeSignature(
    scope: BulkPriceScope,
    operation: BulkPriceOperation,
    value: number | null,
    reason: string,
    affectedRows: PriceUpdatePreviewRow[]
  ): string {
    const items = affectedRows
      .map((r) => `${r.productId}:${r.oldPrice}->${r.newPrice}`)
      .sort()
      .join(',');
    return `${scope}|${operation}|${value ?? ''}|${reason.toLowerCase()}|${items}`;
  }
}
