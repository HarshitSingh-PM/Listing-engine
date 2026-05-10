import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarService } from '@core/services/car.service';
import { AuthService } from '@core/auth/auth.service';
import { Car, CarStatus } from '@core/models/car.model';
import { IconComponent } from '@shared/components/icon.component';
import { StatusPillComponent } from '@shared/components/status-pill.component';
import { EmptyStateComponent } from '@shared/components/empty-state.component';
import { SarPipe } from '@shared/pipes/sar.pipe';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';

interface Tab {
  key: CarStatus;
  label: string;
  hint: string;
}

@Component({
  selector: 'app-listed-cars',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent, StatusPillComponent, EmptyStateComponent, SarPipe, RelativeTimePipe],
  template: `
    <div class="space-y-5 animate-fade-in">
      <!-- Tabs -->
      <div class="card p-1.5 inline-flex flex-wrap gap-1">
        @for (t of tabs; track t.key) {
          <button
            (click)="active.set(t.key)"
            class="px-3.5 py-2 text-sm rounded-md transition-all flex items-center gap-2"
            [class.bg-bg-2]="active() === t.key"
            [class.text-ink-0]="active() === t.key"
            [class.text-ink-2]="active() !== t.key"
          >
            {{ t.label }}
            <span class="chip-muted text-[10px]">{{ countFor(t.key) }}</span>
          </button>
        }
      </div>

      <!-- Toolbar -->
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative flex-1 min-w-[240px] max-w-md">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            class="input pl-9"
            [(ngModel)]="search"
            placeholder="Search by name, VIN, model…"
          />
        </div>
        <div class="text-xs text-ink-2">
          {{ filtered().length }} of {{ tabRows().length }} cars
        </div>
        @if (!isAdmin()) {
          <span class="chip-muted ml-auto"><app-icon name="eye" [size]="12" /> Read-only access</span>
        }
      </div>

      <!-- Table -->
      <div class="table-wrap">
        @if (filtered().length === 0) {
          <app-empty-state
            icon="🚗"
            title="No cars in this state"
            [message]="'Try a different tab or clear your search.'"
          />
        } @else {
          <table class="tbl">
            <thead>
              <tr>
                <th>Car</th>
                <th>Year / Mileage</th>
                <th>Cost</th>
                <th>List price</th>
                <th>AI suggestion</th>
                <th>Status</th>
                <th>Listed</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of filtered(); track c.id) {
                <tr class="animate-fade-in">
                  <td>
                    <div class="flex items-center gap-3">
                      <img [src]="c.imageUrl" [alt]="c.name" class="w-12 h-12 rounded-md object-cover" />
                      <div>
                        <div class="font-medium text-ink-0">{{ c.name }}</div>
                        <a [href]="c.link" target="_blank" class="text-xs text-info hover:underline truncate max-w-[260px] block">
                          {{ c.link }}
                        </a>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div>{{ c.year }}</div>
                    <div class="text-xs text-ink-3">{{ c.mileageKm.toLocaleString() }} km · {{ c.condition }}</div>
                  </td>
                  <td class="text-ink-2">{{ c.costPriceSar | sar }}</td>
                  <td class="font-medium">{{ c.listPriceSar | sar }}</td>
                  <td>
                    <div class="flex items-center gap-2">
                      <span [class]="aiClass(c)">{{ c.aiSuggestedPriceSar | sar }}</span>
                      @if (c.aiSuggestion === 'increase') {
                        <span class="text-ok text-xs flex items-center"><app-icon name="arrow-up" [size]="12" /></span>
                      } @else if (c.aiSuggestion === 'decrease') {
                        <span class="text-err text-xs flex items-center"><app-icon name="arrow-down" [size]="12" /></span>
                      }
                    </div>
                  </td>
                  <td><app-status-pill [status]="c.status" /></td>
                  <td class="text-ink-2">{{ c.listedAt | relativeTime }}</td>
                  <td>
                    <div class="flex justify-end gap-1.5">
                      <a [routerLink]="['/inspection', c.id]" class="btn-ghost text-xs px-2 py-1.5" title="View details">
                        <app-icon name="eye" [size]="14" />
                        <span class="hidden xl:inline">View</span>
                      </a>
                      @for (a of actionsFor(c); track a.label) {
                        <button
                          class="btn-ghost text-xs px-2 py-1.5"
                          [class.opacity-40]="!isAdmin()"
                          [disabled]="!isAdmin()"
                          [title]="a.label"
                          (click)="apply(c, a.next)"
                        >
                          <app-icon [name]="a.icon" [size]="14" />
                          <span class="hidden xl:inline">{{ a.label }}</span>
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `
})
export class ListedCarsComponent {
  private cars = inject(CarService);
  private auth = inject(AuthService);

  isAdmin = this.auth.isAdmin;

  tabs: Tab[] = [
    { key: 'live', label: 'Live', hint: 'Visible on website' },
    { key: 'reserved', label: 'Reserved', hint: 'Held for a buyer' },
    { key: 'sold_out', label: 'Sold out', hint: 'Hidden from on-site search' },
    { key: 'deactivated', label: 'Deactivated', hint: 'Hidden everywhere' },
    { key: 'deleted', label: 'Deleted', hint: 'Soft-deleted' }
  ];

  active = signal<CarStatus>('live');
  search = '';

  tabRows = computed(() => this.cars.cars().filter((c) => c.status === this.active()));
  filtered = computed(() => {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.tabRows();
    return this.tabRows().filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.vin.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q)
    );
  });

  countFor(key: CarStatus): number {
    return this.cars.cars().filter((c) => c.status === key).length;
  }

  actionsFor(c: Car): { label: string; icon: 'check' | 'close' | 'lock' | 'play' | 'pause' | 'trash' | 'archive'; next: CarStatus }[] {
    switch (c.status) {
      case 'live':
        return [
          { label: 'Reserve', icon: 'lock', next: 'reserved' },
          { label: 'Mark sold', icon: 'archive', next: 'sold_out' },
          { label: 'Deactivate', icon: 'pause', next: 'deactivated' },
          { label: 'Delete', icon: 'trash', next: 'deleted' }
        ];
      case 'reserved':
        return [
          { label: 'Un-reserve', icon: 'play', next: 'live' },
          { label: 'Mark sold', icon: 'archive', next: 'sold_out' }
        ];
      case 'sold_out':
        return [
          { label: 'Mark available', icon: 'play', next: 'live' },
          { label: 'Deactivate', icon: 'pause', next: 'deactivated' }
        ];
      case 'deactivated':
        return [
          { label: 'Reactivate', icon: 'play', next: 'live' },
          { label: 'Delete', icon: 'trash', next: 'deleted' }
        ];
      case 'deleted':
        return [{ label: 'Restore', icon: 'play', next: 'live' }];
    }
  }

  apply(car: Car, next: CarStatus): void {
    if (!this.isAdmin()) return;
    this.cars.setStatus(car.id, next);
  }

  aiClass(c: Car): string {
    const delta = (c.aiSuggestedPriceSar - c.listPriceSar) / c.listPriceSar;
    if (delta > 0.05) return 'text-ok font-medium';
    if (delta < -0.05) return 'text-err font-medium';
    return 'text-ink-1';
  }
}
