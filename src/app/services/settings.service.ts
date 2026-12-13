import { Injectable, effect, inject, signal } from '@angular/core';
import { CursorService } from '../cursor/cursor.service';
import { ThemeId, ThemeService } from './theme.service';

export type ThemeMode = ThemeId;
export type CurrencyCode =
  | 'PKR' | 'USD' | 'GBP' | 'EUR' | 'AED' | 'SAR'
  | 'TRY' | 'CNY' | 'JPY' | 'INR' | 'BDT' | 'MYR'
  | 'IDR' | 'QAR' | 'KWD' | 'OMR' | 'BHD' | 'CAD' | 'AUD';
export type ShoppingRegion = 'PK' | 'US' | 'GB' | 'AE' | 'SA' | 'EU'
  | 'TR' | 'CN' | 'JP' | 'IN' | 'BD' | 'MY' | 'ID'
  | 'QA' | 'KW' | 'OM' | 'BH' | 'CA' | 'AU';
/** ISO timestamp of last manual exchange-rate update */
export const EXCHANGE_RATE_LAST_UPDATED = '2026-11-30T00:00:00Z';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateAgainstPkr: number; // 1 PKR in this currency
  decimals: number;
  isFallback: boolean;
  notes: string;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly cursorService = inject(CursorService);
  private readonly themeService = inject(ThemeService);

  private readonly CURRENCY_KEY = 'velji_currency';
  private readonly REGION_KEY = 'velji_region';
  private readonly MOTION_KEY = 'velji_reduced_motion';

  readonly currencies: Record<CurrencyCode, CurrencyConfig> = {
    PKR: {
      code: 'PKR',
      symbol: 'Rs. ',
      name: 'Pakistani Rupee (Default)',
      rateAgainstPkr: 1.0,
      decimals: 0,
      isFallback: false,
      notes: 'Canonical shop currency. All final checkouts and COD orders are billed in PKR.',
    },
    USD: {
      code: 'USD',
      symbol: '$',
      name: 'US Dollar',
      rateAgainstPkr: 1 / 278.5,
      decimals: 2,
      isFallback: true,
      notes: 'Configurable fallback rate ($1 ≈ Rs. 278.50). For international customer estimation.',
    },
    GBP: {
      code: 'GBP',
      symbol: '£',
      name: 'British Pound',
      rateAgainstPkr: 1 / 362.0,
      decimals: 2,
      isFallback: true,
      notes: 'Configurable fallback rate (£1 ≈ Rs. 362.00). Indicative conversion only.',
    },
    EUR: {
      code: 'EUR',
      symbol: '€',
      name: 'Euro',
      rateAgainstPkr: 1 / 302.0,
      decimals: 2,
      isFallback: true,
      notes: 'Configurable fallback rate (€1 ≈ Rs. 302.00). Indicative conversion only.',
    },
    AED: {
      code: 'AED',
      symbol: 'AED ',
      name: 'UAE Dirham',
      rateAgainstPkr: 1 / 75.8,
      decimals: 2,
      isFallback: true,
      notes: 'Configurable fallback rate (1 AED ≈ Rs. 75.80). Gulf regional estimate.',
    },
    SAR: {
      code: 'SAR',
      symbol: 'SAR ',
      name: 'Saudi Riyal',
      rateAgainstPkr: 1 / 74.2,
      decimals: 2,
      isFallback: true,
      notes: 'Configurable fallback rate (1 SAR ≈ Rs. 74.20). Gulf regional estimate.',
    },
    TRY: { code: 'TRY', symbol: '₺', name: 'Turkish Lira', rateAgainstPkr: 1 / 8.6, decimals: 2, isFallback: true, notes: '₺1 ≈ Rs. 8.60. Indicative only.' },
    CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', rateAgainstPkr: 1 / 38.3, decimals: 2, isFallback: true, notes: '¥1 ≈ Rs. 38.30. Indicative only.' },
    JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rateAgainstPkr: 1 / 1.86, decimals: 0, isFallback: true, notes: '¥1 ≈ Rs. 1.86. Indicative only.' },
    INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateAgainstPkr: 1 / 3.35, decimals: 2, isFallback: true, notes: '₹1 ≈ Rs. 3.35. Indicative only.' },
    BDT: { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka', rateAgainstPkr: 1 / 2.57, decimals: 2, isFallback: true, notes: '৳1 ≈ Rs. 2.57. Indicative only.' },
    MYR: { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', rateAgainstPkr: 1 / 63.0, decimals: 2, isFallback: true, notes: 'RM1 ≈ Rs. 63.00. Indicative only.' },
    IDR: { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', rateAgainstPkr: 1 / 0.018, decimals: 0, isFallback: true, notes: 'Rp1 ≈ Rs. 0.018. Indicative only.' },
    QAR: { code: 'QAR', symbol: 'QR ', name: 'Qatari Riyal', rateAgainstPkr: 1 / 76.5, decimals: 2, isFallback: true, notes: 'QR1 ≈ Rs. 76.50. Indicative only.' },
    KWD: { code: 'KWD', symbol: 'KD ', name: 'Kuwaiti Dinar', rateAgainstPkr: 1 / 904.0, decimals: 3, isFallback: true, notes: 'KD1 ≈ Rs. 904.00. Indicative only.' },
    OMR: { code: 'OMR', symbol: 'OMR ', name: 'Omani Rial', rateAgainstPkr: 1 / 723.0, decimals: 3, isFallback: true, notes: 'OMR1 ≈ Rs. 723.00. Indicative only.' },
    BHD: { code: 'BHD', symbol: 'BD ', name: 'Bahraini Dinar', rateAgainstPkr: 1 / 739.0, decimals: 3, isFallback: true, notes: 'BD1 ≈ Rs. 739.00. Indicative only.' },
    CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', rateAgainstPkr: 1 / 204.0, decimals: 2, isFallback: true, notes: 'C$1 ≈ Rs. 204.00. Indicative only.' },
    AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rateAgainstPkr: 1 / 180.0, decimals: 2, isFallback: true, notes: 'A$1 ≈ Rs. 180.00. Indicative only.' },
  };

  readonly regions: Array<{
    code: ShoppingRegion;
    name: string;
    flag: string;
    currency: CurrencyCode;
    shippingEnabled: boolean;
    codSupported: boolean;
    shippingFeePkr: number;
    taxRatePercent: number;
  }> = [
    { code: 'PK', name: 'Pakistan (Default - COD supported)', flag: '🇵🇰', currency: 'PKR', shippingEnabled: true, codSupported: true, shippingFeePkr: 250, taxRatePercent: 0 },
    { code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD', shippingEnabled: true, codSupported: false, shippingFeePkr: 4500, taxRatePercent: 0 },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', shippingEnabled: true, codSupported: false, shippingFeePkr: 4200, taxRatePercent: 0 },
    { code: 'EU', name: 'European Union', flag: '🇪🇺', currency: 'EUR', shippingEnabled: true, codSupported: false, shippingFeePkr: 4400, taxRatePercent: 0 },
    { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', currency: 'AED', shippingEnabled: true, codSupported: false, shippingFeePkr: 2800, taxRatePercent: 5 },
    { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', currency: 'SAR', shippingEnabled: true, codSupported: false, shippingFeePkr: 3000, taxRatePercent: 15 },
    { code: 'TR', name: 'Turkey', flag: '🇹🇷', currency: 'TRY', shippingEnabled: false, codSupported: false, shippingFeePkr: 3800, taxRatePercent: 0 },
    { code: 'CN', name: 'China', flag: '🇨🇳', currency: 'CNY', shippingEnabled: false, codSupported: false, shippingFeePkr: 3900, taxRatePercent: 0 },
    { code: 'JP', name: 'Japan', flag: '🇯🇵', currency: 'JPY', shippingEnabled: false, codSupported: false, shippingFeePkr: 4600, taxRatePercent: 0 },
    { code: 'IN', name: 'India', flag: '🇮🇳', currency: 'INR', shippingEnabled: false, codSupported: false, shippingFeePkr: 2500, taxRatePercent: 0 },
    { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', currency: 'BDT', shippingEnabled: false, codSupported: false, shippingFeePkr: 2600, taxRatePercent: 0 },
    { code: 'MY', name: 'Malaysia', flag: '🇲🇾', currency: 'MYR', shippingEnabled: true, codSupported: false, shippingFeePkr: 3400, taxRatePercent: 0 },
    { code: 'ID', name: 'Indonesia', flag: '🇮🇩', currency: 'IDR', shippingEnabled: false, codSupported: false, shippingFeePkr: 3600, taxRatePercent: 0 },
    { code: 'QA', name: 'Qatar', flag: '🇶🇦', currency: 'QAR', shippingEnabled: true, codSupported: false, shippingFeePkr: 2900, taxRatePercent: 0 },
    { code: 'KW', name: 'Kuwait', flag: '🇰🇼', currency: 'KWD', shippingEnabled: true, codSupported: false, shippingFeePkr: 3100, taxRatePercent: 0 },
    { code: 'OM', name: 'Oman', flag: '🇴🇲', currency: 'OMR', shippingEnabled: true, codSupported: false, shippingFeePkr: 2900, taxRatePercent: 5 },
    { code: 'BH', name: 'Bahrain', flag: '🇧🇭', currency: 'BHD', shippingEnabled: true, codSupported: false, shippingFeePkr: 2950, taxRatePercent: 10 },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'CAD', shippingEnabled: true, codSupported: false, shippingFeePkr: 4600, taxRatePercent: 0 },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'AUD', shippingEnabled: true, codSupported: false, shippingFeePkr: 4800, taxRatePercent: 0 },
  ];

  readonly exchangeRateLastUpdated = EXCHANGE_RATE_LAST_UPDATED;

  /** Reactive theme proxy from centralized ThemeService */
  readonly currentTheme = this.themeService.currentTheme;
  readonly currentCurrency = signal<CurrencyCode>(this.getInitialCurrency());
  readonly currentRegion = signal<ShoppingRegion>(this.getInitialRegion());
  readonly reducedMotion = signal<boolean>(this.getInitialReducedMotion());
  readonly trolleyCursor = signal<boolean>(this.cursorService.enabled());

  constructor() {
    effect(() => {
      const reduce = this.reducedMotion();
      if (typeof document !== 'undefined') {
        if (reduce) {
          document.documentElement.classList.add('velji-reduced-motion');
        } else {
          document.documentElement.classList.remove('velji-reduced-motion');
        }
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.MOTION_KEY, String(reduce));
      }
    });

    effect(() => {
      const cursorOn = this.trolleyCursor();
      this.cursorService.setEnabled(cursorOn);
    });
  }

  setTheme(theme: ThemeMode): void {
    this.themeService.setTheme(theme);
  }

  setCurrency(currency: CurrencyCode): void {
    this.currentCurrency.set(currency);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.CURRENCY_KEY, currency);
    }
  }

  setRegion(region: ShoppingRegion): void {
    this.currentRegion.set(region);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.REGION_KEY, region);
    }
    const match = this.regions.find((r) => r.code === region);
    if (match) {
      this.setCurrency(match.currency);
    }
  }

  setTrolleyCursor(enabled: boolean): void {
    this.trolleyCursor.set(enabled);
    this.cursorService.setEnabled(enabled);
  }

  setReducedMotion(enabled: boolean): void {
    this.reducedMotion.set(enabled);
  }

  formatPrice(pkrAmount: number, options?: { showOriginalPkr?: boolean }): string {
    const code = this.currentCurrency();
    const config = this.currencies[code] ?? this.currencies.PKR;

    if (code === 'PKR') {
      return `${config.symbol}${Math.round(pkrAmount).toLocaleString('en-PK')}`;
    }

    const converted = pkrAmount * config.rateAgainstPkr;
    const formattedForeign = `${config.symbol}${converted.toFixed(config.decimals)}`;

    if (options?.showOriginalPkr) {
      return `${formattedForeign} (Rs. ${Math.round(pkrAmount)})`;
    }
    return formattedForeign;
  }

  getCurrencyInfo(): CurrencyConfig {
    return this.currencies[this.currentCurrency()] ?? this.currencies.PKR;
  }

  getCurrencyList(): CurrencyConfig[] {
    return Object.values(this.currencies);
  }

  getActiveRegionInfo() {
    return this.regions.find((r) => r.code === this.currentRegion()) ?? this.regions[0];
  }

  updateExchangeRate(code: CurrencyCode, rateAgainstPkr: number): void {
    if (code === 'PKR' || rateAgainstPkr <= 0) return;
    this.currencies[code] = {
      ...this.currencies[code],
      rateAgainstPkr,
    };
  }

  private getInitialCurrency(): CurrencyCode {
    if (typeof localStorage === 'undefined') return 'PKR';
    const saved = localStorage.getItem(this.CURRENCY_KEY) as CurrencyCode | null;
    if (saved && this.currencies[saved]) {
      return saved;
    }
    return 'PKR';
  }

  private getInitialRegion(): ShoppingRegion {
    if (typeof localStorage === 'undefined') return 'PK';
    const saved = localStorage.getItem(this.REGION_KEY) as ShoppingRegion | null;
    if (saved && this.regions.some((r) => r.code === saved)) {
      return saved;
    }
    return 'PK';
  }

  private getInitialReducedMotion(): boolean {
    if (typeof localStorage === 'undefined') return false;
    const saved = localStorage.getItem(this.MOTION_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }
}
