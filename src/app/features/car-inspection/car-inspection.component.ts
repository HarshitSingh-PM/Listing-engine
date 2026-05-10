import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CarService } from '@core/services/car.service';
import { AuthService } from '@core/auth/auth.service';
import { Car, InspectionStage } from '@core/models/car.model';
import { IconComponent } from '@shared/components/icon.component';
import { StatusPillComponent } from '@shared/components/status-pill.component';
import { AvatarComponent } from '@shared/components/avatar.component';
import { EmptyStateComponent } from '@shared/components/empty-state.component';
import { SarPipe } from '@shared/pipes/sar.pipe';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-car-inspection',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    IconComponent,
    StatusPillComponent,
    AvatarComponent,
    EmptyStateComponent,
    SarPipe,
    RelativeTimePipe
  ],
  template: `
    <div class="grid lg:grid-cols-[1fr_440px] gap-5 animate-fade-in">
      <!-- Left: list -->
      <div class="space-y-4">
        <div class="card p-1.5 inline-flex flex-wrap gap-1">
          @for (s of stages; track s.key) {
            <button
              (click)="stage.set(s.key); selected.set(null)"
              class="px-3.5 py-2 text-sm rounded-md transition-all flex items-center gap-2"
              [class.bg-bg-2]="stage() === s.key"
              [class.text-ink-0]="stage() === s.key"
              [class.text-ink-2]="stage() !== s.key"
            >
              {{ s.label }}
              <span class="chip-muted text-[10px]">{{ countFor(s.key) }}</span>
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="relative flex-1 min-w-[240px] max-w-md">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"><app-icon name="search" [size]="16" /></span>
            <input class="input pl-9" [(ngModel)]="search" placeholder="Search car or VIN…" />
          </div>
          <span class="text-xs text-ink-2">{{ rows().length }} cars</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          @if (rows().length === 0) {
            <div class="md:col-span-2">
              <app-empty-state icon="🔍" title="Nothing here" message="No cars match this stage right now." />
            </div>
          }
          @for (c of rows(); track c.id) {
            <div
              class="card card-hover p-4 animate-fade-in cursor-pointer"
              [class.border-brand]="selected()?.id === c.id"
              [class.shadow-glow]="selected()?.id === c.id"
              (click)="selected.set(c)"
            >
              <div class="flex gap-3">
                <img [src]="c.imageUrl" [alt]="c.name" class="w-20 h-20 rounded-md object-cover" />
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <div class="font-medium truncate">{{ c.name }}</div>
                    <app-status-pill [stage]="c.inspectionStage" />
                  </div>
                  <div class="text-xs text-ink-3 mt-0.5 truncate">{{ c.vin }} · {{ c.mileageKm.toLocaleString() }} km</div>
                  <div class="flex items-center justify-between mt-2">
                    <span class="text-sm font-semibold">{{ c.listPriceSar | sar }}</span>
                    <div class="flex items-center gap-2 text-[11px]">
                      <span class="chip-muted">Score {{ c.inspection.overallScorePct }}</span>
                      <span class="text-ink-2">{{ c.updatedAt | relativeTime }}</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between mt-2 text-[11px]">
                    <div class="flex items-center gap-2 text-ink-2">
                      <app-avatar [name]="c.inspector" color="#3b82f6" [size]="18" />
                      <span class="truncate">{{ c.inspector }}</span>
                    </div>
                    <a [routerLink]="['/inspection', c.id]" (click)="$event.stopPropagation()" class="btn-ghost text-xs px-2 py-1">
                      Open <app-icon name="arrow-right" [size]="12" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Right: detail -->
      <aside class="card p-5 sticky top-20 self-start min-h-[300px]">
        @if (!selected()) {
          <app-empty-state icon="👈" title="Select a car" message="Pick a car from the list for a quick preview, or click ‘Open’ on a card for the full inspection report." />
        } @else {
          <div class="space-y-4 animate-slide-up">
            <div class="flex items-start gap-3">
              <img [src]="selected()!.imageUrl" [alt]="selected()!.name" class="w-20 h-20 rounded-lg object-cover" />
              <div class="flex-1">
                <h3 class="font-semibold">{{ selected()!.name }}</h3>
                <div class="text-xs text-ink-3">{{ selected()!.vin }}</div>
                <div class="mt-1.5 flex items-center gap-2">
                  <app-status-pill [stage]="selected()!.inspectionStage" />
                  <span class="chip-muted text-[10px]">Score {{ selected()!.inspection.overallScorePct }}</span>
                </div>
              </div>
            </div>

            <a [routerLink]="['/inspection', selected()!.id]" class="btn-primary w-full justify-center">
              <app-icon name="inspect" [size]="14" /> Open full inspection report
            </a>

            <!-- Stage actions -->
            <div class="card p-3 bg-bg-2">
              <div class="text-xs uppercase tracking-wide text-ink-2 mb-2">Stage actions</div>
              <div class="flex flex-wrap gap-2">
                @if (selected()!.inspectionStage === 'draft') {
                  <button class="btn-primary text-xs" [disabled]="!isAdmin()" (click)="moveTo('reviewed')">
                    <app-icon name="check" [size]="14" /> Mark reviewed
                  </button>
                }
                @if (selected()!.inspectionStage === 'reviewed') {
                  <button class="btn-primary text-xs" [disabled]="!isAdmin()" (click)="moveTo('published')">
                    <app-icon name="check" [size]="14" /> Approve &amp; publish
                  </button>
                  <button class="btn-outline text-xs" [disabled]="!isAdmin()" (click)="moveTo('draft')">
                    <app-icon name="arrow-down" [size]="14" /> Send back to draft
                  </button>
                }
                @if (selected()!.inspectionStage === 'published') {
                  <span class="chip-ok"><app-icon name="check" [size]="12" /> Live on site</span>
                }
              </div>
              @if (!isAdmin()) {
                <div class="text-[11px] text-ink-3 mt-2">
                  <app-icon name="eye" [size]="11" /> Viewer access — actions disabled
                </div>
              }
            </div>

            <!-- Editable fields -->
            <div class="space-y-3">
              <div>
                <label class="text-xs uppercase tracking-wide text-ink-2 font-semibold">List price (SAR)</label>
                <div class="flex gap-2 mt-1">
                  <input
                    type="number"
                    class="input"
                    [ngModel]="editPrice() ?? selected()!.listPriceSar"
                    (ngModelChange)="editPrice.set($event)"
                    [disabled]="!isAdmin()"
                  />
                  <button
                    class="btn-primary"
                    [disabled]="!isAdmin() || editPrice() == null || editPrice() === selected()!.listPriceSar"
                    (click)="savePrice()"
                  >
                    Save
                  </button>
                </div>
                <p class="text-[11px] text-ink-3 mt-1">
                  Editing a published car sends it back to <span class="text-ink-1">reviewed</span> for re-approval.
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <div class="text-[11px] text-ink-3">Mileage</div>
                  <div class="text-sm">{{ selected()!.mileageKm.toLocaleString() }} km</div>
                </div>
                <div>
                  <div class="text-[11px] text-ink-3">Condition</div>
                  <div class="text-sm capitalize">{{ selected()!.condition }}</div>
                </div>
                <div>
                  <div class="text-[11px] text-ink-3">Cost</div>
                  <div class="text-sm">{{ selected()!.costPriceSar | sar }}</div>
                </div>
                <div>
                  <div class="text-[11px] text-ink-3">AI suggested</div>
                  <div class="text-sm">{{ selected()!.aiSuggestedPriceSar | sar }}</div>
                </div>
              </div>
            </div>

            <!-- History -->
            <div class="pt-2 border-t border-line">
              <div class="flex items-center gap-2 mb-3">
                <app-icon name="history" [size]="14" />
                <h4 class="font-semibold text-sm">Action history</h4>
              </div>
              <ol class="space-y-3">
                @for (h of history(); track h.id) {
                  <li class="flex gap-3">
                    <div class="flex flex-col items-center">
                      <div class="w-2 h-2 rounded-full bg-brand mt-1.5"></div>
                      <div class="flex-1 w-px bg-line my-1"></div>
                    </div>
                    <div class="flex-1 pb-2">
                      <div class="text-sm">
                        <span class="font-medium">{{ h.actorName }}</span>
                        <span class="text-ink-2"> · {{ h.actorRole }}</span>
                      </div>
                      <div class="text-sm text-ink-1">{{ h.action }}</div>
                      @if (h.field) {
                        <div class="text-[11px] text-ink-3 mt-0.5">
                          {{ h.field }}: <span class="text-ink-2">{{ h.before ?? '—' }}</span>
                          <app-icon name="arrow-right" [size]="10" />
                          <span class="text-ink-1">{{ h.after ?? '—' }}</span>
                        </div>
                      }
                      <div class="text-[11px] text-ink-3 mt-0.5">{{ h.at | relativeTime }}</div>
                    </div>
                  </li>
                }
              </ol>
            </div>
          </div>
        }
      </aside>
    </div>
  `
})
export class CarInspectionComponent {
  private cars = inject(CarService);
  private auth = inject(AuthService);

  isAdmin = this.auth.isAdmin;

  stages: { key: InspectionStage; label: string }[] = [
    { key: 'draft', label: 'Draft' },
    { key: 'reviewed', label: 'Reviewed' },
    { key: 'published', label: 'Published' }
  ];

  stage = signal<InspectionStage>('draft');
  selected = signal<Car | null>(null);
  search = '';
  editPrice = signal<number | null>(null);

  rows = computed(() => {
    const q = this.search.trim().toLowerCase();
    return this.cars
      .cars()
      .filter((c) => c.inspectionStage === this.stage())
      .filter((c) =>
        !q ? true : c.name.toLowerCase().includes(q) || c.vin.toLowerCase().includes(q)
      );
  });

  history = computed(() => (this.selected() ? this.cars.history(this.selected()!.id) : []));

  countFor(s: InspectionStage): number {
    return this.cars.cars().filter((c) => c.inspectionStage === s).length;
  }

  moveTo(stage: InspectionStage): void {
    if (!this.isAdmin() || !this.selected()) return;
    this.cars.setStage(this.selected()!.id, stage);
    const updated = this.cars.cars().find((c) => c.id === this.selected()!.id);
    if (updated) this.selected.set(updated);
    this.stage.set(stage);
  }

  savePrice(): void {
    const cur = this.selected();
    const next = this.editPrice();
    if (!this.isAdmin() || !cur || next == null) return;
    this.cars.updatePrice(cur.id, next);
    if (cur.inspectionStage === 'published') {
      this.cars.setStage(cur.id, 'reviewed');
    }
    const updated = this.cars.cars().find((c) => c.id === cur.id);
    if (updated) this.selected.set(updated);
    this.editPrice.set(null);
  }
}
