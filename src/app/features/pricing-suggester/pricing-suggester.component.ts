import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CarService } from '@core/services/car.service';
import { AuthService } from '@core/auth/auth.service';
import { PricingAiService } from '@core/services/pricing-ai.service';
import { Car } from '@core/models/car.model';
import { IconComponent } from '@shared/components/icon.component';
import { SarPipe } from '@shared/pipes/sar.pipe';

@Component({
  selector: 'app-pricing-suggester',
  standalone: true,
  imports: [FormsModule, IconComponent, SarPipe],
  template: `
    <div class="space-y-5 animate-fade-in">
      <!-- Hero -->
      <div class="card p-5 flex flex-wrap items-center gap-4">
        <div class="w-11 h-11 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
          <app-icon name="sparkles" [size]="22" />
        </div>
        <div class="flex-1 min-w-[240px]">
          <h2 class="font-semibold">AI Pricing Intelligence</h2>
          <p class="text-sm text-ink-2">
            Suggested prices benchmark each car against the Saudi market based on year, condition, mileage, and trim. Local mode uses seeded suggestions; production calls Claude via your backend.
          </p>
        </div>
        <button
          class="btn-outline"
          (click)="recompute()"
          [disabled]="busy()"
        >
          <app-icon name="sparkles" [size]="14" />
          {{ busy() ? 'Re-computing…' : 'Re-compute all' }}
        </button>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative flex-1 min-w-[240px] max-w-md">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"><app-icon name="search" [size]="16" /></span>
          <input class="input pl-9" [(ngModel)]="search" placeholder="Search live inventory…" />
        </div>
        <div class="card p-1 inline-flex">
          @for (f of filters; track f.key) {
            <button
              class="px-3 py-1.5 text-xs rounded-md transition-all"
              [class.bg-bg-2]="filter() === f.key"
              [class.text-ink-0]="filter() === f.key"
              [class.text-ink-2]="filter() !== f.key"
              (click)="filter.set(f.key)"
            >
              {{ f.label }}
            </button>
          }
        </div>
      </div>

      <!-- Table -->
      <div class="table-wrap">
        <table class="tbl">
          <thead>
            <tr>
              <th>Car</th>
              <th>Year</th>
              <th>Condition</th>
              <th>Cost</th>
              <th>List price</th>
              <th>AI suggested</th>
              <th>Δ</th>
              <th>Suggestion</th>
              <th class="text-right">Apply</th>
            </tr>
          </thead>
          <tbody>
            @for (c of rows(); track c.id) {
              <tr class="animate-fade-in">
                <td>
                  <div class="flex items-center gap-3">
                    <img [src]="c.imageUrl" [alt]="c.name" class="w-10 h-10 rounded-md object-cover" />
                    <div>
                      <div class="font-medium text-ink-0">{{ c.name }}</div>
                      <a [href]="c.link" target="_blank" class="text-xs text-info hover:underline truncate max-w-[260px] block">
                        {{ c.link }}
                      </a>
                    </div>
                  </div>
                </td>
                <td class="text-ink-2">{{ c.year }}</td>
                <td><span class="chip-muted">{{ c.condition }}</span></td>
                <td class="text-ink-2">{{ c.costPriceSar | sar }}</td>
                <td class="font-medium">{{ c.listPriceSar | sar }}</td>
                <td>
                  <span class="font-medium">{{ c.aiSuggestedPriceSar | sar }}</span>
                  <div class="text-[11px] text-ink-3 max-w-[280px] truncate" [title]="c.aiRationale">{{ c.aiRationale }}</div>
                </td>
                <td>
                  <span [class]="deltaClass(c)">{{ deltaText(c) }}</span>
                </td>
                <td>
                  @if (c.aiSuggestion === 'increase') {
                    <span class="chip-ok"><app-icon name="arrow-up" [size]="12" /> Raise</span>
                  } @else if (c.aiSuggestion === 'decrease') {
                    <span class="chip-err"><app-icon name="arrow-down" [size]="12" /> Lower</span>
                  } @else {
                    <span class="chip-muted">Hold</span>
                  }
                </td>
                <td>
                  <div class="flex justify-end">
                    <button
                      class="btn-primary text-xs"
                      [disabled]="!isAdmin() || c.aiSuggestion === 'hold'"
                      [class.opacity-40]="!isAdmin() || c.aiSuggestion === 'hold'"
                      (click)="apply(c)"
                      [title]="!isAdmin() ? 'Viewer access' : 'Set list price to AI suggestion'"
                    >
                      <app-icon name="check" [size]="14" />
                      Apply
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class PricingSuggesterComponent {
  private cars = inject(CarService);
  private auth = inject(AuthService);
  private ai = inject(PricingAiService);

  isAdmin = this.auth.isAdmin;
  busy = signal(false);

  search = '';
  filter = signal<'all' | 'increase' | 'decrease' | 'hold'>('all');
  filters: { key: 'all' | 'increase' | 'decrease' | 'hold'; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'increase', label: 'Raise' },
    { key: 'decrease', label: 'Lower' },
    { key: 'hold', label: 'Hold' }
  ];

  rows = computed(() => {
    const q = this.search.trim().toLowerCase();
    return this.cars.liveCars().filter((c) => {
      if (this.filter() !== 'all' && c.aiSuggestion !== this.filter()) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q) ||
        c.vin.toLowerCase().includes(q)
      );
    });
  });

  deltaText(c: Car): string {
    const d = c.aiSuggestedPriceSar - c.listPriceSar;
    const pct = (d / c.listPriceSar) * 100;
    const sign = d > 0 ? '+' : '';
    return `${sign}${pct.toFixed(1)}%`;
  }

  deltaClass(c: Car): string {
    const d = c.aiSuggestedPriceSar - c.listPriceSar;
    const pct = (d / c.listPriceSar) * 100;
    if (pct > 5) return 'chip-ok';
    if (pct < -5) return 'chip-err';
    return 'chip-muted';
  }

  apply(c: Car): void {
    if (!this.isAdmin()) return;
    this.cars.updatePrice(c.id, c.aiSuggestedPriceSar);
  }

  async recompute(): Promise<void> {
    this.busy.set(true);
    await new Promise((r) => setTimeout(r, 900));
    this.busy.set(false);
  }
}
