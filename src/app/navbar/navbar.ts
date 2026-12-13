import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';
import { WishlistService } from '../services/wishlist.service';
import { RbacService } from '../services/rbac.service';
import { AuditService } from '../services/audit.service';
import { I18nService, LangCode } from '../services/i18n.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown.escape)': 'onEscape()',
  },
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  readonly authService = inject(AuthService);
  readonly cartService = inject(CartService);
  readonly wishlist = inject(WishlistService);
  readonly settings = inject(SettingsService);
  readonly rbac = inject(RbacService);
  private readonly audit = inject(AuditService);
  readonly i18n = inject(I18nService);

  /** Mobile navigation drawer open state */
  readonly isMobileMenuOpen = signal<boolean>(false);

  /** Search query state */
  readonly searchQuery = signal<string>('');

  /** Account dropdown toggle on mobile/desktop */
  readonly isAccountOpen = signal<boolean>(false);

  /** Current logged in user reactive signal */
  readonly currentUser = computed(() => this.authService.currentUser());

  /** User role dashboard path */
  readonly dashboardPath = computed(() => {
    return this.rbac.dashboardPath(this.currentUser()?.role);
  });

  /** Friendly display role name */
  readonly roleLabel = computed(() => {
    return this.rbac.getRoleName(this.currentUser()?.role);
  });

  readonly businessNavigation = computed(() =>
    this.rbac.navigationFor(this.currentUser()?.role)
  );

  ngOnInit(): void {
    // Automatically close the mobile menu whenever the active route changes
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        this.closeMobileMenu();
        this.isAccountOpen.set(false);
      });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
    this.isAccountOpen.set(false);
  }

  onEscape(): void {
    if (this.isMobileMenuOpen()) {
      this.closeMobileMenu();
    }
    if (this.isAccountOpen()) {
      this.isAccountOpen.set(false);
    }
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  onLangChange(code: LangCode): void {
    this.i18n.setLang(code);
  }

  onSearch(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    const query = this.searchQuery().trim();
    if (query) {
      this.router.navigate(['/shop'], { queryParams: { q: query } });
      this.closeMobileMenu();
    } else {
      this.router.navigate(['/shop']);
      this.closeMobileMenu();
    }
  }

  clearSearch(): void {
    this.searchQuery.set('');
  }

  logout(): void {
    this.audit.record('Logout', 'Authentication', this.currentUser()?.username ?? 'Unknown');
    this.authService.logout();
    this.closeMobileMenu();
    this.router.navigate(['/login']);
  }
}
