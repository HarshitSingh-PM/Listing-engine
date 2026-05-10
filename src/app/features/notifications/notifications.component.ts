import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '@core/services/notification.service';
import { AppNotification, NotificationKind } from '@core/models/notification.model';
import { IconComponent } from '@shared/components/icon.component';
import { EmptyStateComponent } from '@shared/components/empty-state.component';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [FormsModule, IconComponent, EmptyStateComponent, RelativeTimePipe],
  template: `
    <div class="space-y-5 animate-fade-in">
      <div class="flex flex-wrap items-center gap-3">
        <div class="card p-1 inline-flex flex-wrap gap-1">
          @for (f of filters; track f.key) {
            <button
              class="px-3 py-1.5 text-xs rounded-md transition-all flex items-center gap-2"
              [class.bg-bg-2]="filter() === f.key"
              [class.text-ink-0]="filter() === f.key"
              [class.text-ink-2]="filter() !== f.key"
              (click)="filter.set(f.key)"
            >
              <app-icon [name]="f.icon" [size]="14" />
              {{ f.label }}
              <span class="chip-muted text-[10px]">{{ countFor(f.key) }}</span>
            </button>
          }
        </div>
        <div class="ml-auto flex items-center gap-2">
          <span class="text-xs text-ink-2">{{ unread() }} unread</span>
          <button class="btn-outline text-xs" (click)="markAll()" [disabled]="unread() === 0">
            <app-icon name="check" [size]="14" /> Mark all read
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        @if (filtered().length === 0) {
          <div class="md:col-span-2">
            <app-empty-state icon="🔔" title="All caught up" message="No notifications match this filter." />
          </div>
        }
        @for (n of filtered(); track n.id) {
          <div
            class="card p-4 flex gap-3 animate-fade-in card-hover"
            [class.opacity-70]="n.read"
            [class.border-l-4]="!n.read"
            [class.border-l-brand]="!n.read"
          >
            <div
              class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              [style.background]="iconBg(n.severity)"
              [style.color]="iconFg(n.severity)"
            >
              <app-icon [name]="iconFor(n.kind)" [size]="20" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-3">
                <div class="font-medium">{{ n.title }}</div>
                <span class="text-[11px] text-ink-3 whitespace-nowrap">{{ n.createdAt | relativeTime }}</span>
              </div>
              <p class="text-sm text-ink-2 mt-0.5">{{ n.message }}</p>
              <div class="flex items-center gap-2 mt-2">
                @if (n.carName) {
                  <span class="chip-muted">{{ n.carName }}</span>
                }
                <span [class]="severityChip(n.severity)">{{ kindLabel(n.kind) }}</span>
                <div class="ml-auto flex gap-2">
                  @if (n.carId) {
                    <button class="btn-ghost text-xs" (click)="open(n)">
                      View car <app-icon name="arrow-right" [size]="12" />
                    </button>
                  }
                  @if (!n.read) {
                    <button class="btn-ghost text-xs" (click)="markRead(n)">
                      <app-icon name="check" [size]="12" /> Mark read
                    </button>
                  }
                  <button class="btn-ghost text-xs" (click)="dismiss(n)">
                    <app-icon name="close" [size]="12" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class NotificationsComponent {
  private notif = inject(NotificationService);
  private router = inject(Router);

  unread = this.notif.unreadCount;

  filters: { key: NotificationKind | 'all' | 'unread'; label: string; icon: 'bell' | 'tag' | 'history' | 'sparkles' | 'filter' }[] = [
    { key: 'all', label: 'All', icon: 'bell' },
    { key: 'unread', label: 'Unread', icon: 'sparkles' },
    { key: 'inventory_aged_10', label: 'Aged 10d', icon: 'history' },
    { key: 'inventory_aged_30', label: 'Aged 30d', icon: 'history' },
    { key: 'inventory_aged_90', label: 'Aged 90d', icon: 'history' },
    { key: 'price_delta', label: 'Price drift', icon: 'tag' },
    { key: 'approval_pending_3d', label: 'Approval > 3d', icon: 'filter' },
    { key: 'review_pending_3d', label: 'Review > 3d', icon: 'filter' }
  ];

  filter = signal<NotificationKind | 'all' | 'unread'>('all');

  filtered = computed(() => {
    const f = this.filter();
    if (f === 'all') return this.notif.items();
    if (f === 'unread') return this.notif.items().filter((n) => !n.read);
    return this.notif.items().filter((n) => n.kind === f);
  });

  countFor(key: NotificationKind | 'all' | 'unread'): number {
    if (key === 'all') return this.notif.items().length;
    if (key === 'unread') return this.notif.items().filter((n) => !n.read).length;
    return this.notif.items().filter((n) => n.kind === key).length;
  }

  iconFor(kind: NotificationKind): 'history' | 'tag' | 'filter' {
    if (kind.startsWith('inventory_aged')) return 'history';
    if (kind === 'price_delta') return 'tag';
    return 'filter';
  }

  kindLabel(kind: NotificationKind): string {
    return {
      inventory_aged_10: 'Inventory · 10d',
      inventory_aged_30: 'Inventory · 30d',
      inventory_aged_90: 'Inventory · 90d',
      price_delta: 'Price drift',
      approval_pending_3d: 'Approval pending',
      review_pending_3d: 'Review pending'
    }[kind];
  }

  severityChip(sev: 'info' | 'warn' | 'err'): string {
    return sev === 'err' ? 'chip-err' : sev === 'warn' ? 'chip-warn' : 'chip-info';
  }

  iconBg(sev: 'info' | 'warn' | 'err'): string {
    return sev === 'err' ? 'rgba(239,68,68,0.12)' : sev === 'warn' ? 'rgba(245,158,11,0.12)' : 'rgba(59,130,246,0.12)';
  }

  iconFg(sev: 'info' | 'warn' | 'err'): string {
    return sev === 'err' ? '#ef4444' : sev === 'warn' ? '#f59e0b' : '#3b82f6';
  }

  markAll(): void {
    this.notif.markAllRead();
  }

  markRead(n: AppNotification): void {
    this.notif.markRead(n.id);
  }

  dismiss(n: AppNotification): void {
    this.notif.remove(n.id);
  }

  open(n: AppNotification): void {
    this.notif.markRead(n.id);
    if (n.carId) {
      this.router.navigate(['/inspection', n.carId]);
    } else {
      this.router.navigateByUrl('/inspection');
    }
  }
}
