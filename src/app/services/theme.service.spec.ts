import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeService, ThemeId } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.body.removeAttribute('data-theme');
  });

  it('offers exactly the five supported themes and defaults to Green + White + Red', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.themes.map(({ id }) => id)).toEqual([
      'full-green',
      'full-blue',
      'full-red',
      'white-green',
      'green-white-red',
    ] satisfies ThemeId[]);
    expect(service.currentTheme()).toBe('green-white-red');
  });

  it('restores a supported saved theme', () => {
    localStorage.setItem('velji_theme', 'full-blue');
    expect(TestBed.inject(ThemeService).currentTheme()).toBe('full-blue');
  });

  it('falls back to the default for an unsupported saved value', () => {
    localStorage.setItem('velji_theme', 'unsupported-theme');
    expect(TestBed.inject(ThemeService).currentTheme()).toBe('green-white-red');
  });

  it('switches immediately to every supported theme', () => {
    const service = TestBed.inject(ThemeService);
    const themeIds: ThemeId[] = service.themes.map(({ id }) => id);

    for (const id of themeIds) {
      service.setTheme(id);
      expect(service.currentTheme()).toBe(id);
    }
  });

  it('applies the selected theme to the document and persists it', () => {
    const service = TestBed.inject(ThemeService);
    service.setTheme('full-red');
    TestBed.flushEffects();

    expect(document.documentElement.getAttribute('data-theme')).toBe('full-red');
    expect(document.body.getAttribute('data-theme')).toBe('full-red');
    expect(localStorage.getItem('velji_theme')).toBe('full-red');
  });
});
