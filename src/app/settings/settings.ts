import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { I18nService, LangCode } from '../services/i18n.service';
import { CurrencyCode, SettingsService, ShoppingRegion } from '../services/settings.service';
import { ThemeConfig, ThemeId, ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  readonly settings = inject(SettingsService);
  readonly themeService = inject(ThemeService);
  readonly i18n = inject(I18nService);

  readonly closeRequested = output<void>();

  readonly themeOptions: readonly ThemeConfig[] = this.themeService.themes;

  selectTheme(themeId: ThemeId): void {
    this.themeService.setTheme(themeId);
  }

  selectCurrency(currency: CurrencyCode): void {
    this.settings.setCurrency(currency);
  }

  selectRegion(region: ShoppingRegion): void {
    this.settings.setRegion(region);
  }

  selectLanguage(lang: LangCode): void {
    this.i18n.setLang(lang);
  }

  toggleCursor(): void {
    this.settings.setTrolleyCursor(!this.settings.trolleyCursor());
  }

  toggleReducedMotion(): void {
    this.settings.setReducedMotion(!this.settings.reducedMotion());
  }

  close(): void {
    this.closeRequested.emit();
  }
}
