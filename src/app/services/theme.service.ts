import { Injectable, effect, signal } from '@angular/core';

export type ThemeId = 'full-green' | 'full-blue' | 'full-red' | 'white-green' | 'green-white-red';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  bg: string;
  cardBg: string;
  headerBg: string;
  sidebarBg: string;
  primaryButton: string;
  primaryButtonText: string;
  text: string;
  textMuted: string;
  borderColor: string;
  accent: string;
  previewColors: string[];
}

const DEFAULT_THEME: ThemeId = 'green-white-red';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly THEME_KEY = 'velji_theme';

  readonly themes: readonly ThemeConfig[] = [
    {
      id: 'full-green',
      name: 'Full Green',
      tagline: 'A rich, natural forest-green palette with crisp white text and buttons.',
      bg: '#14532d',
      cardBg: '#166534',
      headerBg: '#064e3b',
      sidebarBg: '#052e16',
      primaryButton: '#ffffff',
      primaryButtonText: '#14532d',
      text: '#ffffff',
      textMuted: '#dcfce7',
      borderColor: '#4ade80',
      accent: '#86efac',
      previewColors: ['#14532d', '#166534', '#064e3b', '#ffffff', '#14532d'],
    },
    {
      id: 'full-blue',
      name: 'Full Blue',
      tagline: 'A clean, confident blue palette with white text and clear contrast.',
      bg: '#1e3a8a',
      cardBg: '#1e40af',
      headerBg: '#172554',
      sidebarBg: '#0f172a',
      primaryButton: '#ffffff',
      primaryButtonText: '#1e3a8a',
      text: '#ffffff',
      textMuted: '#dbeafe',
      borderColor: '#60a5fa',
      accent: '#93c5fd',
      previewColors: ['#1e3a8a', '#1e40af', '#172554', '#ffffff', '#1e3a8a'],
    },
    {
      id: 'full-red',
      name: 'Full Red',
      tagline: 'An elegant deep-red palette balanced with white text and bright surfaces.',
      bg: '#7f1d1d',
      cardBg: '#991b1b',
      headerBg: '#450a0a',
      sidebarBg: '#3f0b0b',
      primaryButton: '#ffffff',
      primaryButtonText: '#7f1d1d',
      text: '#ffffff',
      textMuted: '#fee2e2',
      borderColor: '#f87171',
      accent: '#fca5a5',
      previewColors: ['#7f1d1d', '#991b1b', '#450a0a', '#ffffff', '#7f1d1d'],
    },
    {
      id: 'white-green',
      name: 'Full White with Green Text',
      tagline: 'A premium, minimal white canvas with readable green text and accents.',
      bg: '#ffffff',
      cardBg: '#ffffff',
      headerBg: '#166534',
      sidebarBg: '#14532d',
      primaryButton: '#166534',
      primaryButtonText: '#ffffff',
      text: '#14532d',
      textMuted: '#365b40',
      borderColor: '#86b98e',
      accent: '#2e7d32',
      previewColors: ['#ffffff', '#f0fdf4', '#166534', '#86b98e', '#14532d'],
    },
    {
      id: 'green-white-red',
      name: 'Green + White + Red',
      tagline: 'A fresh white storefront with green branding and red offer highlights.',
      bg: '#ffffff',
      cardBg: '#ffffff',
      headerBg: '#166534',
      sidebarBg: '#14532d',
      primaryButton: '#166534',
      primaryButtonText: '#ffffff',
      text: '#14532d',
      textMuted: '#365b40',
      borderColor: '#86b98e',
      accent: '#dc2626',
      previewColors: ['#166534', '#ffffff', '#dc2626', '#86b98e', '#14532d'],
    },
  ];

  readonly currentTheme = signal<ThemeId>(this.getInitialTheme());

  constructor() {
    effect(() => {
      const theme = this.currentTheme();
      this.applyThemeToDOM(theme);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.THEME_KEY, theme);
      }
    });
  }

  setTheme(theme: ThemeId): void {
    this.currentTheme.set(theme);
  }

  getThemeConfig(themeId: ThemeId): ThemeConfig {
    return this.themes.find((theme) => theme.id === themeId) ?? this.themes[4];
  }

  private applyThemeToDOM(theme: ThemeId): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const body = document.body;

    root.setAttribute('data-theme', theme);
    body.setAttribute('data-theme', theme);

    root.classList.remove(...this.themes.map(({ id }) => `theme-${id}`));
    root.classList.add(`theme-${theme}`);
  }

  private getInitialTheme(): ThemeId {
    if (typeof localStorage === 'undefined') return DEFAULT_THEME;
    const saved = localStorage.getItem(this.THEME_KEY);
    return this.themes.find(({ id }) => id === saved)?.id ?? DEFAULT_THEME;
  }
}
