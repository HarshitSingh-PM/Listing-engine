import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject, computed } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { AnalyticsService } from '@core/services/analytics.service';
import { CarService } from '@core/services/car.service';
import { NotificationService } from '@core/services/notification.service';
import { IconComponent } from '@shared/components/icon.component';
import { AvatarComponent } from '@shared/components/avatar.component';
import { StatusPillComponent } from '@shared/components/status-pill.component';
import { SarPipe } from '@shared/pipes/sar.pipe';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { RouterLink } from '@angular/router';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [IconComponent, AvatarComponent, StatusPillComponent, SarPipe, RelativeTimePipe, RouterLink],
  template: `
    <div class="space-y-6 animate-fade-in">
      <!-- Greeting / KPI strip -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="card p-5 card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase tracking-wider text-ink-2">Live cars</span>
            <span class="chip-ok"><app-icon name="check" [size]="12" /> active</span>
          </div>
          <div class="text-3xl font-bold mt-2">{{ kpi().live }}</div>
          <div class="text-xs text-ink-2 mt-1">Avg {{ kpi().avgDaysInInventory }}d in inventory</div>
        </div>
        <div class="card p-5 card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase tracking-wider text-ink-2">Pending publish</span>
            <span class="chip-warn animate-pulse-soft">action</span>
          </div>
          <div class="text-3xl font-bold mt-2">{{ kpi().pendingPublish }}</div>
          <div class="text-xs text-ink-2 mt-1">Reviewed, awaiting approval</div>
        </div>
        <div class="card p-5 card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase tracking-wider text-ink-2">Pending inspection</span>
            <span class="chip-info">draft</span>
          </div>
          <div class="text-3xl font-bold mt-2">{{ kpi().pendingInspection }}</div>
          <div class="text-xs text-ink-2 mt-1">Awaiting listing review</div>
        </div>
        <div class="card p-5 card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase tracking-wider text-ink-2">Sold out (30d)</span>
            <span class="chip-muted">archive</span>
          </div>
          <div class="text-3xl font-bold mt-2">{{ kpi().soldOut }}</div>
          <div class="text-xs text-ink-2 mt-1">Hidden from on-site search</div>
        </div>
      </div>

      <!-- Secondary KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="card p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-info/10 text-info flex items-center justify-center"><app-icon name="lock" /></div>
          <div>
            <div class="text-xl font-bold">{{ kpi().reserved }}</div>
            <div class="text-xs text-ink-2">Reserved</div>
          </div>
        </div>
        <div class="card p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-warn/10 text-warn flex items-center justify-center"><app-icon name="pause" /></div>
          <div>
            <div class="text-xl font-bold">{{ kpi().deactivated }}</div>
            <div class="text-xs text-ink-2">Deactivated</div>
          </div>
        </div>
        <div class="card p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-err/10 text-err flex items-center justify-center"><app-icon name="trash" /></div>
          <div>
            <div class="text-xl font-bold">{{ kpi().deleted }}</div>
            <div class="text-xs text-ink-2">Deleted</div>
          </div>
        </div>
        <div class="card p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-brand/10 text-brand flex items-center justify-center"><app-icon name="bell" /></div>
          <div>
            <div class="text-xl font-bold">{{ unread() }}</div>
            <div class="text-xs text-ink-2">Open notifications</div>
          </div>
        </div>
      </div>

      <!-- Charts row -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="card p-5 lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-semibold">Listing &amp; inspection — last 14 days</h3>
              <p class="text-xs text-ink-2">Cars listed per day vs cars inspected per day</p>
            </div>
            <div class="flex gap-2 text-xs">
              <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-brand"></span>Listed</span>
              <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-info"></span>Inspected</span>
            </div>
          </div>
          <div class="h-64"><canvas #lineChart></canvas></div>
        </div>
        <div class="card p-5">
          <h3 class="font-semibold mb-1">Inventory mix</h3>
          <p class="text-xs text-ink-2 mb-4">Status distribution today</p>
          <div class="h-64"><canvas #doughnut></canvas></div>
        </div>
      </div>

      <!-- Performance + recent -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold">Inspection team — performance</h3>
            <span class="chip-muted">last 30d</span>
          </div>
          <div class="space-y-3">
            @for (p of inspectors(); track p.name) {
              <div class="flex items-center gap-3">
                <app-avatar [name]="p.name" [color]="colorFor(p.name)" [size]="32" />
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <span class="text-sm font-medium">{{ p.name }}</span>
                    <span class="text-xs text-ink-2">{{ p.count }} inspections · TAT {{ p.avgTatHours }}h</span>
                  </div>
                  <div class="h-1.5 bg-bg-2 rounded-full mt-1 overflow-hidden">
                    <div class="h-full bg-info rounded-full transition-all" [style.width.%]="(p.count / inspectorMax()) * 100"></div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold">Listing team — performance</h3>
            <span class="chip-muted">last 30d</span>
          </div>
          <div class="space-y-3">
            @for (p of listers(); track p.name) {
              <div class="flex items-center gap-3">
                <app-avatar [name]="p.name" [color]="colorFor(p.name)" [size]="32" />
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <span class="text-sm font-medium">{{ p.name }}</span>
                    <span class="text-xs text-ink-2">{{ p.count }} listings · TAT {{ p.avgTatHours }}h</span>
                  </div>
                  <div class="h-1.5 bg-bg-2 rounded-full mt-1 overflow-hidden">
                    <div class="h-full bg-brand rounded-full transition-all" [style.width.%]="(p.count / listerMax()) * 100"></div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Recently published -->
      <div class="card overflow-hidden">
        <div class="flex items-center justify-between p-5 pb-3">
          <div>
            <h3 class="font-semibold">Recently published</h3>
            <p class="text-xs text-ink-2">Most recent additions across all teams</p>
          </div>
          <a routerLink="/listed-cars" class="btn-outline text-xs">
            View all <app-icon name="arrow-right" [size]="14" />
          </a>
        </div>
        <table class="tbl">
          <thead>
            <tr>
              <th>Car</th>
              <th>Status</th>
              <th>List price</th>
              <th>Inspector</th>
              <th>Listed</th>
            </tr>
          </thead>
          <tbody>
            @for (c of recent(); track c.id) {
              <tr>
                <td>
                  <div class="flex items-center gap-3">
                    <img [src]="c.imageUrl" [alt]="c.name" class="w-10 h-10 rounded-md object-cover" />
                    <div>
                      <div class="font-medium text-ink-0">{{ c.name }}</div>
                      <div class="text-xs text-ink-3">{{ c.vin }}</div>
                    </div>
                  </div>
                </td>
                <td><app-status-pill [status]="c.status" /></td>
                <td>{{ c.listPriceSar | sar }}</td>
                <td class="text-ink-2">{{ c.inspector }}</td>
                <td class="text-ink-2">{{ c.listedAt | relativeTime }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  private analytics = inject(AnalyticsService);
  private cars = inject(CarService);
  private notifications = inject(NotificationService);

  kpi = this.analytics.kpis;
  unread = this.notifications.unreadCount;

  inspectors = computed(() => this.analytics.inspectorPerformance().slice(0, 5));
  listers = computed(() => this.analytics.listerPerformance().slice(0, 5));
  inspectorMax = computed(() => Math.max(1, ...this.inspectors().map((p) => p.count)));
  listerMax = computed(() => Math.max(1, ...this.listers().map((p) => p.count)));

  recent = computed(() =>
    [...this.cars.cars()]
      .filter((c) => c.status === 'live' || c.status === 'reserved')
      .sort((a, b) => +new Date(b.listedAt) - +new Date(a.listedAt))
      .slice(0, 6)
  );

  @ViewChild('lineChart') lineChart!: ElementRef<HTMLCanvasElement>;
  @ViewChild('doughnut') doughnut!: ElementRef<HTMLCanvasElement>;
  private charts: Chart[] = [];

  ngAfterViewInit(): void {
    const series = this.analytics.dailySeries();
    const lineCtx = this.lineChart.nativeElement.getContext('2d')!;
    const grad1 = lineCtx.createLinearGradient(0, 0, 0, 240);
    grad1.addColorStop(0, 'rgba(255,90,31,0.35)');
    grad1.addColorStop(1, 'rgba(255,90,31,0)');
    const grad2 = lineCtx.createLinearGradient(0, 0, 0, 240);
    grad2.addColorStop(0, 'rgba(59,130,246,0.35)');
    grad2.addColorStop(1, 'rgba(59,130,246,0)');

    this.charts.push(
      new Chart(this.lineChart.nativeElement, {
        type: 'line',
        data: {
          labels: series.labels,
          datasets: [
            {
              label: 'Listed',
              data: series.listed,
              borderColor: '#ff5a1f',
              backgroundColor: grad1,
              tension: 0.35,
              fill: true,
              pointRadius: 0,
              borderWidth: 2
            },
            {
              label: 'Inspected',
              data: series.inspected,
              borderColor: '#3b82f6',
              backgroundColor: grad2,
              tension: 0.35,
              fill: true,
              pointRadius: 0,
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#8a8a9a' } },
            y: {
              grid: { color: 'rgba(255,255,255,0.05)' },
              ticks: { color: '#8a8a9a' },
              beginAtZero: true
            }
          }
        }
      })
    );

    const k = this.kpi();
    this.charts.push(
      new Chart(this.doughnut.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Live', 'Reserved', 'Sold out', 'Deactivated', 'Deleted'],
          datasets: [
            {
              data: [k.live, k.reserved, k.soldOut, k.deactivated, k.deleted],
              backgroundColor: ['#22c55e', '#3b82f6', '#8a8a9a', '#f59e0b', '#ef4444'],
              borderColor: '#16161d',
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#c9c9d4', boxWidth: 10, padding: 12 }
            }
          }
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.charts.forEach((c) => c.destroy());
  }

  colorFor(name: string): string {
    const palette = ['#ff5a1f', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
    let hash = 0;
    for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
    return palette[Math.abs(hash) % palette.length] as string;
  }
}
