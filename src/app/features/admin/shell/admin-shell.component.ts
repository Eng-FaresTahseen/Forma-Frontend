import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: 'dashboard', icon: '▦' },
  { label: 'Analytics', path: 'analytics', icon: '📈' },
  { label: 'Users', path: 'users', icon: '👤' },
  { label: 'Subscriptions', path: 'subscriptions', icon: '💳' },
  { label: 'Subscription Requests', path: 'subscription-requests', icon: '🗂' },
  { label: 'Redemption Codes', path: 'redemption-codes', icon: '🎟' },
  { label: 'Support', path: 'support', icon: '💬' },
  { label: 'FAQ', path: 'faq', icon: '❓' },
  { label: 'AI Spending', path: 'ai-spend', icon: '⚡' },
  { label: 'App Releases', path: 'app-releases', icon: '📦' },
];

@Component({
  selector: 'forma-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly route = inject(ActivatedRoute);

  protected readonly navItems = NAV_ITEMS;
  protected readonly collapsed = signal(false);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly me = this.auth.adminMe;

  /**
   * Derived from the active route's `title` (set per-route in admin.routes.ts),
   * e.g. "Forma Admin — Subscription audit" -> "Dashboard / Subscription audit".
   * Falls back to the matched nav item's label when a route sets no title.
   */
  protected readonly breadcrumb = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => this.computeBreadcrumb())
    ),
    { initialValue: 'Dashboard' }
  );

  constructor() {
    // Admin routes must never be indexed (spec section 5).
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  private computeBreadcrumb(): string {
    const pageTitle = this.title.getTitle().replace(/^Forma Admin\s*—\s*/, '').trim();
    if (pageTitle && pageTitle !== 'Dashboard') return `Dashboard / ${pageTitle}`;
    if (pageTitle === 'Dashboard') return 'Dashboard';

    const segment = this.router.url.split('/').filter(Boolean)[1] ?? 'dashboard';
    const match = this.navItems.find((item) => item.path === segment);
    return match ? `Dashboard / ${match.label}` : 'Dashboard';
  }

  toggleSidebar(): void {
    this.collapsed.update((v) => !v);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/admin/login');
  }
}
