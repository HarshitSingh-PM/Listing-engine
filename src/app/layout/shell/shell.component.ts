import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { NotificationService } from '@core/services/notification.service';
import { IconComponent } from '@shared/components/icon.component';
import { AvatarComponent } from '@shared/components/avatar.component';
import { RoleBadgeComponent } from '@shared/components/role-badge.component';

interface NavItem {
  label: string;
  path: string;
  icon: 'dashboard' | 'bell' | 'tag' | 'car' | 'inspect' | 'gear';
  adminOnly?: boolean;
  badge?: () => number;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, IconComponent, AvatarComponent, RoleBadgeComponent],
  template: `
    <div class="min-h-screen flex bg-bg-0">
      <!-- Sidebar -->
      <aside
        class="bg-bg-1 border-r border-line flex flex-col transition-all duration-300 sticky top-0 h-screen"
        [class.w-64]="!collapsed()"
        [class.w-16]="collapsed()"
      >
        <div class="h-16 flex items-center gap-3 px-4 border-b border-line">
          <div
            class="w-9 h-9 rounded-lg bg-brand flex items-center justify-center font-bold text-white shadow-glow"
          >
            C
          </div>
          @if (!collapsed()) {
            <div class="flex flex-col leading-tight animate-fade-in">
              <span class="font-bold text-ink-0">Carly Portal</span>
              <span class="text-[11px] text-ink-2">Listing &amp; Procurement</span>
            </div>
          }
        </div>

        <nav class="flex-1 py-4 overflow-y-auto">
          @for (item of visibleNav(); track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="bg-bg-2 text-ink-0 border-l-2 border-brand"
              [routerLinkActiveOptions]="{ exact: false }"
              class="group relative flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-ink-2 hover:text-ink-0 hover:bg-bg-2 transition-all"
              [title]="collapsed() ? item.label : ''"
            >
              <app-icon [name]="item.icon" [size]="20" />
              @if (!collapsed()) {
                <span class="text-sm font-medium animate-fade-in flex-1">{{ item.label }}</span>
                @if (item.badge && item.badge() > 0) {
                  <span class="chip-err animate-pulse-soft">{{ item.badge() }}</span>
                }
              } @else if (item.badge && item.badge() > 0) {
                <span
                  class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-err animate-pulse-soft"
                ></span>
              }
            </a>
          }
        </nav>

        <button
          (click)="toggleCollapsed()"
          class="m-2 p-2 rounded-lg hover:bg-bg-2 text-ink-2 hover:text-ink-0 transition-all flex items-center gap-2 text-xs"
        >
          <app-icon name="menu" [size]="16" />
          @if (!collapsed()) {
            <span>Collapse</span>
          }
        </button>
      </aside>

      <!-- Main -->
      <div class="flex-1 flex flex-col min-w-0">
        <header
          class="h-16 bg-bg-1/80 backdrop-blur sticky top-0 z-10 border-b border-line px-6 flex items-center justify-between gap-4"
        >
          <div class="flex items-center gap-3">
            <h1 class="text-lg font-semibold text-ink-0">{{ pageTitle() }}</h1>
          </div>
          <div class="flex items-center gap-3">
            <button
              class="relative p-2 rounded-lg hover:bg-bg-2 text-ink-1 hover:text-ink-0 transition-all"
              (click)="goNotifications()"
              title="Notifications"
            >
              <app-icon name="bell" />
              @if (unread() > 0) {
                <span
                  class="absolute -top-0.5 -right-0.5 w-4 h-4 text-[10px] flex items-center justify-center rounded-full bg-brand text-white font-bold animate-pulse-soft"
                  >{{ unread() }}</span
                >
              }
            </button>

            @if (user()) {
              <div class="flex items-center gap-3 pl-3 border-l border-line">
                <app-avatar [name]="user()!.name" [color]="user()!.avatarColor" [size]="34" />
                <div class="hidden md:flex flex-col leading-tight">
                  <span class="text-sm font-medium text-ink-0">{{ user()!.name }}</span>
                  <span class="text-[11px] text-ink-3">{{ user()!.email }}</span>
                </div>
                <app-role-badge [role]="user()!.role" />
                <button
                  class="btn-ghost"
                  (click)="logout()"
                  title="Sign out"
                >
                  <app-icon name="logout" />
                </button>
              </div>
            }
          </div>
        </header>

        <main class="flex-1 p-6 animate-fade-in">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class ShellComponent {
  private auth = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  user = this.auth.user;
  isAdmin = this.auth.isAdmin;
  unread = this.notifications.unreadCount;

  collapsed = signal(false);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  private nav: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Notifications', path: '/notifications', icon: 'bell', badge: () => this.notifications.unreadCount() },
    { label: 'Pricing Suggester', path: '/pricing', icon: 'tag' },
    { label: 'Listed Cars', path: '/listed-cars', icon: 'car' },
    { label: 'Car Inspection', path: '/inspection', icon: 'inspect' },
    { label: 'Settings', path: '/settings', icon: 'gear', adminOnly: true }
  ];

  visibleNav = computed(() => this.nav.filter((n) => !n.adminOnly || this.isAdmin()));

  pageTitle = computed(() => {
    const url = this.currentUrl();
    const found = this.nav.find((n) => url.startsWith(n.path));
    return found?.label ?? 'Carly Portal';
  });

  toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
  }

  goNotifications(): void {
    this.router.navigateByUrl('/notifications');
  }

  logout(): void {
    this.auth.logout();
  }
}
