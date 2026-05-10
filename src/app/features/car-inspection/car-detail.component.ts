import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CarService } from '@core/services/car.service';
import { AuthService } from '@core/auth/auth.service';
import {
  Car,
  CarPhoto,
  CheckScore,
  ComfortFeatures,
  InspectionStage,
  SafetyFeatures
} from '@core/models/car.model';
import { IconComponent } from '@shared/components/icon.component';
import { StatusPillComponent } from '@shared/components/status-pill.component';
import { AvatarComponent } from '@shared/components/avatar.component';
import { EmptyStateComponent } from '@shared/components/empty-state.component';
import { SarPipe } from '@shared/pipes/sar.pipe';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';

type TabKey = 'overview' | 'images' | 'inspection' | 'dent' | 'specification' | 'features';
type GalleryCategory = 'all' | CarPhoto['category'];

interface FeatureRow {
  label: string;
  on: boolean;
}

@Component({
  selector: 'app-car-detail',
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
    @if (!car()) {
      <app-empty-state icon="🔍" title="Car not found" message="The car you’re looking for doesn’t exist or was removed." />
    } @else {
      <div class="space-y-5 animate-fade-in">
        <!-- Sticky review bar -->
        <div class="sticky top-16 z-10 -mx-6 px-6 py-3 bg-bg-0/85 backdrop-blur border-b border-line">
          <div class="flex items-center gap-3 flex-wrap">
            <a routerLink="/inspection" class="btn-ghost text-xs"><span class="rotate-180 inline-block"><app-icon name="arrow-right" [size]="14" /></span> Back</a>
            <div class="flex items-center gap-3 min-w-0 flex-1">
              <h2 class="font-semibold text-lg truncate">{{ car()!.name }} · <span class="text-ink-2 font-normal">{{ car()!.trim }}</span></h2>
              <app-status-pill [stage]="car()!.inspectionStage" />
              <span class="chip-muted text-[11px]">{{ car()!.vin }}</span>
            </div>
            <div class="flex items-center gap-2">
              @if (car()!.inspectionStage === 'draft') {
                <button class="btn-primary text-sm" [disabled]="!isAdmin()" (click)="moveTo('reviewed')">
                  <app-icon name="check" [size]="14" /> Mark reviewed
                </button>
              }
              @if (car()!.inspectionStage === 'reviewed') {
                <button class="btn-outline text-sm" [disabled]="!isAdmin()" (click)="moveTo('draft')">
                  <app-icon name="arrow-down" [size]="14" /> Send back
                </button>
                <button class="btn-primary text-sm" [disabled]="!isAdmin()" (click)="moveTo('published')">
                  <app-icon name="check" [size]="14" /> Approve &amp; publish
                </button>
              }
              @if (car()!.inspectionStage === 'published') {
                <span class="chip-ok"><app-icon name="check" [size]="12" /> Live</span>
                <button class="btn-outline text-sm" [disabled]="!isAdmin()" (click)="moveTo('reviewed')">
                  <app-icon name="edit" [size]="14" /> Re-open
                </button>
              }
            </div>
          </div>

          <!-- Tabs -->
          <div class="flex flex-wrap gap-1 mt-3 -mb-1">
            @for (t of tabs; track t.key; let idx = $index) {
              <button
                class="px-3.5 py-2 text-sm rounded-md transition-all flex items-center gap-2"
                [class.bg-bg-2]="tab() === t.key"
                [class.text-ink-0]="tab() === t.key"
                [class.text-ink-2]="tab() !== t.key"
                (click)="tab.set(t.key)"
              >
                <span class="text-[11px] text-ink-3 font-mono">{{ idx + 1 }}.</span>
                {{ t.label }}
                @if (t.key === 'inspection') {
                  <span class="chip-muted text-[10px]">{{ totalChecks() }}</span>
                }
                @if (t.key === 'images') {
                  <span class="chip-muted text-[10px]">{{ car()!.photos.length }}</span>
                }
                @if (t.key === 'features') {
                  <span class="chip-muted text-[10px]">{{ activeFeatureCount() }}</span>
                }
              </button>
            }
          </div>
        </div>

        <!-- ============ OVERVIEW ============ -->
        @if (tab() === 'overview') {
          <div class="space-y-5 animate-fade-in">
            <div class="grid lg:grid-cols-[1.3fr_1fr] gap-5">
              <div class="card p-3">
                <img [src]="car()!.imageUrl" [alt]="car()!.name" class="w-full aspect-[4/3] object-cover rounded-lg" />
                <div class="mt-3 grid grid-cols-6 gap-2">
                  @for (p of car()!.photos.slice(0, 6); track p.url) {
                    <img [src]="p.url" [alt]="p.caption" class="aspect-square rounded-md object-cover" />
                  }
                </div>
              </div>
              <div class="space-y-4">
                <!-- Score gauge -->
                <div class="card p-5">
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <div class="text-xs uppercase tracking-wider text-ink-2">Overall inspection score</div>
                      <div class="text-3xl font-bold mt-1">{{ car()!.inspection.overallScorePct }}<span class="text-ink-3 text-xl">/100</span></div>
                    </div>
                    <div class="relative w-20 h-20">
                      <svg viewBox="0 0 36 36" class="w-full h-full -rotate-90">
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#2a2a36" stroke-width="3" />
                        <circle
                          cx="18" cy="18" r="15.9" fill="none"
                          [attr.stroke]="scoreColor(car()!.inspection.overallScorePct)"
                          stroke-width="3" stroke-linecap="round"
                          [attr.stroke-dasharray]="100 + ' ' + 100"
                          [attr.stroke-dashoffset]="100 - car()!.inspection.overallScorePct"
                          pathLength="100" class="transition-all duration-700"
                        />
                      </svg>
                    </div>
                  </div>
                  <p class="text-sm text-ink-2">Inspected {{ car()!.inspection.inspectedAt | relativeTime }} at {{ car()!.inspection.inspectionLocation }}.</p>
                  <div class="grid grid-cols-4 gap-2 mt-4 text-center">
                    <div class="p-2 rounded-lg bg-bg-2"><div class="text-[10px] text-ink-3">Not checked</div><div class="text-base font-semibold text-ink-2">{{ counts().not_checked }}</div></div>
                    <div class="p-2 rounded-lg bg-bg-2"><div class="text-[10px] text-ink-3">Passed</div><div class="text-base font-semibold text-ok">{{ counts().passed }}</div></div>
                    <div class="p-2 rounded-lg bg-bg-2"><div class="text-[10px] text-ink-3">Warning</div><div class="text-base font-semibold text-warn">{{ counts().warning }}</div></div>
                    <div class="p-2 rounded-lg bg-bg-2"><div class="text-[10px] text-ink-3">Failed</div><div class="text-base font-semibold text-err">{{ counts().failed }}</div></div>
                  </div>
                </div>

                <!-- Pricing -->
                <div class="card p-5">
                  <h3 class="font-semibold mb-3">Pricing</h3>
                  <div class="grid grid-cols-3 gap-3">
                    <div><div class="text-[11px] text-ink-3">Cost</div><div class="text-lg font-semibold">{{ car()!.costPriceSar | sar }}</div></div>
                    <div><div class="text-[11px] text-ink-3">List price</div><div class="text-lg font-semibold">{{ car()!.listPriceSar | sar }}</div></div>
                    <div>
                      <div class="text-[11px] text-ink-3">AI suggested</div>
                      <div class="text-lg font-semibold flex items-center gap-1">
                        {{ car()!.aiSuggestedPriceSar | sar }}
                        @if (car()!.aiSuggestion === 'increase') { <app-icon name="arrow-up" [size]="14" /> }
                        @else if (car()!.aiSuggestion === 'decrease') { <app-icon name="arrow-down" [size]="14" /> }
                      </div>
                    </div>
                  </div>
                  <p class="text-xs text-ink-2 mt-3">{{ car()!.aiRationale }}</p>
                  <div class="mt-3 flex items-center gap-2">
                    <input type="number" class="input"
                      [ngModel]="editPrice() ?? car()!.listPriceSar"
                      (ngModelChange)="editPrice.set($event)"
                      [disabled]="!isAdmin()" placeholder="Update list price" />
                    <button class="btn-primary text-sm" [disabled]="!canSavePrice()" (click)="savePrice()">
                      <app-icon name="check" [size]="14" /> Save
                    </button>
                  </div>
                  @if (car()!.inspectionStage === 'published') {
                    <p class="text-[11px] text-warn mt-2"><app-icon name="history" [size]="11" /> Editing will roll back to <span class="text-ink-1">reviewed</span>.</p>
                  }
                </div>
              </div>
            </div>

            <!-- Vehicle details -->
            <div class="card p-5">
              <h3 class="font-semibold mb-4">Vehicle details</h3>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 text-sm">
                <div><div class="text-[11px] text-ink-3">Make / Model</div><div>{{ car()!.make }} {{ car()!.model }}</div></div>
                <div><div class="text-[11px] text-ink-3">Trim</div><div>{{ car()!.trim }}</div></div>
                <div><div class="text-[11px] text-ink-3">Year</div><div>{{ car()!.year }}</div></div>
                <div><div class="text-[11px] text-ink-3">Body</div><div>{{ car()!.bodyType }}</div></div>
                <div><div class="text-[11px] text-ink-3">Mileage</div><div>{{ car()!.mileageKm.toLocaleString() }} km</div></div>
                <div><div class="text-[11px] text-ink-3">Fuel</div><div class="capitalize">{{ car()!.fuelType }}</div></div>
                <div><div class="text-[11px] text-ink-3">Transmission</div><div class="capitalize">{{ car()!.transmission }}</div></div>
                <div><div class="text-[11px] text-ink-3">Condition</div><div class="capitalize">{{ car()!.condition }}</div></div>
                <div><div class="text-[11px] text-ink-3">Exterior</div><div>{{ car()!.exteriorColor }}</div></div>
                <div><div class="text-[11px] text-ink-3">Interior</div><div>{{ car()!.interiorColor }}</div></div>
                <div><div class="text-[11px] text-ink-3">VIN</div><div class="font-mono text-xs">{{ car()!.vin }}</div></div>
                <div><div class="text-[11px] text-ink-3">Plate</div><div class="font-mono text-xs">{{ car()!.plate }}</div></div>
                <div><div class="text-[11px] text-ink-3">Owners</div><div>{{ car()!.inspection.ownerCount }}</div></div>
                <div><div class="text-[11px] text-ink-3">Reg. expiry</div><div>{{ car()!.inspection.registrationExpiry | relativeTime }}</div></div>
                <div>
                  <div class="text-[11px] text-ink-3">Inspector</div>
                  <div class="flex items-center gap-2"><app-avatar [name]="car()!.inspector" color="#3b82f6" [size]="22" /><span>{{ car()!.inspector }}</span></div>
                </div>
                <div>
                  <div class="text-[11px] text-ink-3">Listing owner</div>
                  <div class="flex items-center gap-2"><app-avatar [name]="car()!.listingOwner" color="#ff5a1f" [size]="22" /><span>{{ car()!.listingOwner }}</span></div>
                </div>
              </div>
            </div>

            <!-- Inspector notes -->
            <div class="card p-5">
              <div class="flex items-center gap-2 mb-2"><app-icon name="edit" [size]="16" /><h3 class="font-semibold">Inspector notes</h3></div>
              <p class="text-sm text-ink-1 leading-relaxed">{{ car()!.inspection.inspectorNotes }}</p>
            </div>

            <!-- Documents -->
            <div class="card p-5">
              <div class="flex items-center gap-2 mb-3"><app-icon name="archive" [size]="16" /><h3 class="font-semibold">Documents</h3></div>
              <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                @for (d of car()!.documents; track d.name) {
                  <a [href]="d.url" target="_blank" class="card card-hover p-4 flex items-start gap-3">
                    <div class="w-10 h-10 rounded-lg bg-info/10 text-info flex items-center justify-center shrink-0"><app-icon name="archive" [size]="18" /></div>
                    <div class="min-w-0">
                      <div class="font-medium text-sm truncate">{{ d.name }}</div>
                      <div class="text-[11px] text-ink-3 mt-0.5 capitalize">{{ d.type.replace('_', ' ') }}</div>
                      <div class="text-[11px] text-ink-3 mt-0.5">{{ d.uploadedAt | relativeTime }}</div>
                    </div>
                  </a>
                }
              </div>
            </div>

            <!-- Accidents -->
            <div class="card p-5">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2"><app-icon name="history" [size]="16" /><h3 class="font-semibold">Accident history</h3></div>
                @if (car()!.inspection.accidents.length === 0) {
                  <span class="chip-ok"><app-icon name="check" [size]="12" /> No accidents reported</span>
                } @else {
                  <span class="chip-warn">{{ car()!.inspection.accidents.length }} record(s)</span>
                }
              </div>
              @if (car()!.inspection.accidents.length > 0) {
                <ul class="space-y-3">
                  @for (a of car()!.inspection.accidents; track a.date) {
                    <li class="flex items-start gap-3">
                      <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        [style.background]="severityBg(a.severity)" [style.color]="severityFg(a.severity)">
                        <app-icon name="history" [size]="16" />
                      </div>
                      <div class="flex-1">
                        <div class="flex items-center gap-2">
                          <span class="font-medium capitalize">{{ a.severity }}</span>
                          <span class="text-xs text-ink-3">· {{ a.date | relativeTime }}</span>
                          @if (a.repaired) { <span class="chip-ok">repaired</span> }
                        </div>
                        <p class="text-sm text-ink-1 mt-0.5">{{ a.description }}</p>
                      </div>
                    </li>
                  }
                </ul>
              }
            </div>

            <!-- Service records -->
            <div class="card p-5">
              <div class="flex items-center gap-2 mb-3">
                <app-icon name="history" [size]="16" /><h3 class="font-semibold">Service history</h3>
                @if (!car()!.inspection.serviceHistoryAvailable) {
                  <span class="chip-warn ml-2">Original booklet not available</span>
                }
              </div>
              <table class="tbl">
                <thead><tr><th>Date</th><th>Mileage</th><th>Workshop</th><th>Notes</th></tr></thead>
                <tbody>
                  @for (s of car()!.inspection.serviceRecords; track s.date) {
                    <tr>
                      <td class="whitespace-nowrap">{{ s.date | relativeTime }}</td>
                      <td>{{ s.mileageKm.toLocaleString() }} km</td>
                      <td>{{ s.workshop }}</td>
                      <td class="text-ink-2">{{ s.notes }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- ============ IMAGES ============ -->
        @if (tab() === 'images') {
          <div class="space-y-4 animate-fade-in">
            <div class="flex flex-wrap items-center gap-2">
              @for (cat of categories; track cat) {
                <button
                  class="px-3 py-1.5 text-xs rounded-full border transition-colors"
                  [class.bg-bg-2]="galleryFilter() === cat"
                  [class.border-brand]="galleryFilter() === cat"
                  [class.text-ink-0]="galleryFilter() === cat"
                  [class.border-line]="galleryFilter() !== cat"
                  [class.text-ink-2]="galleryFilter() !== cat"
                  (click)="setCategory(cat)"
                >
                  <span class="capitalize">{{ cat }}</span>
                  <span class="ml-1 text-ink-3">{{ countCat(cat) }}</span>
                </button>
              }
            </div>
            <div class="card overflow-hidden">
              <table class="tbl">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Caption</th>
                    <th>Category</th>
                    <th class="text-center">Show on home</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of filteredPhotos(); track p.url) {
                    <tr class="animate-fade-in">
                      <td>
                        <img [src]="p.url" [alt]="p.caption" class="w-24 h-16 object-cover rounded-md" />
                      </td>
                      <td class="font-medium text-ink-0">{{ p.caption }}</td>
                      <td><span class="chip-muted capitalize">{{ p.category }}</span></td>
                      <td class="text-center">
                        @if (p.showOnHomePage) {
                          <span class="chip-ok"><app-icon name="check" [size]="12" /> Yes</span>
                        } @else {
                          <span class="chip-muted">No</span>
                        }
                      </td>
                      <td>
                        <div class="flex justify-end gap-1.5">
                          <button class="btn-ghost text-xs" [disabled]="!isAdmin()" title="Edit caption">
                            <app-icon name="edit" [size]="12" />
                          </button>
                          <button class="btn-ghost text-xs text-err" [disabled]="!isAdmin()" title="Remove">
                            <app-icon name="trash" [size]="12" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- ============ INSPECTION REPORT ============ -->
        @if (tab() === 'inspection') {
          <div class="space-y-5 animate-fade-in">
            <!-- Sticky section nav -->
            <div class="card p-2 inline-flex flex-wrap gap-1 sticky top-44 z-[5]">
              @for (s of car()!.inspection.sections; track s.key) {
                <a
                  [href]="'#sec-' + s.key"
                  class="px-3 py-1.5 text-xs rounded-md text-ink-2 hover:text-ink-0 hover:bg-bg-2 transition-colors flex items-center gap-2"
                >
                  {{ s.label }}
                  <span class="text-[10px]" [style.color]="scoreColor(s.scorePct)">{{ s.scorePct }}%</span>
                </a>
              }
            </div>

            @for (sec of car()!.inspection.sections; track sec.key) {
              <div class="card p-5" [id]="'sec-' + sec.key">
                <div class="flex items-center justify-between mb-3">
                  <h3 class="font-semibold text-base">{{ sec.label }}</h3>
                  <div class="flex items-center gap-3">
                    <div class="w-32 h-1.5 bg-bg-2 rounded-full overflow-hidden">
                      <div class="h-full rounded-full transition-all" [style.width.%]="sec.scorePct" [style.background]="scoreColor(sec.scorePct)"></div>
                    </div>
                    <span class="text-sm font-semibold" [style.color]="scoreColor(sec.scorePct)">{{ sec.scorePct }}%</span>
                  </div>
                </div>
                <div class="card overflow-hidden">
                  <table class="tbl">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th class="text-center w-32">Not Checked</th>
                        <th class="text-center w-32">Passed</th>
                        <th class="text-center w-32">Warning</th>
                        <th class="text-center w-32">Failed</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (chk of sec.checks; track chk.name) {
                        <tr>
                          <td>
                            <div class="font-medium">{{ chk.name }}</div>
                            @if (chk.note) {
                              <div class="text-[11px] text-ink-3 mt-0.5">{{ chk.note }}</div>
                            }
                          </td>
                          @for (st of states; track st) {
                            <td class="text-center">
                              <button
                                class="w-5 h-5 rounded-full border-2 inline-flex items-center justify-center transition-all"
                                [class.bg-ink-3]="chk.score === st && st === 'not_checked'"
                                [class.bg-ok]="chk.score === st && st === 'passed'"
                                [class.bg-warn]="chk.score === st && st === 'warning'"
                                [class.bg-err]="chk.score === st && st === 'failed'"
                                [class.border-line]="chk.score !== st"
                                [class.border-ink-3]="chk.score === st && st === 'not_checked'"
                                [class.border-ok]="chk.score === st && st === 'passed'"
                                [class.border-warn]="chk.score === st && st === 'warning'"
                                [class.border-err]="chk.score === st && st === 'failed'"
                                [disabled]="!isAdmin()"
                                (click)="setScore(sec.key, chk.name, st)"
                                [title]="stateLabel(st)"
                              >
                                @if (chk.score === st) {
                                  <span class="w-1.5 h-1.5 rounded-full bg-bg-0"></span>
                                }
                              </button>
                            </td>
                          }
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            <!-- Tyres detail (brand text fields) -->
            <div class="card p-5" id="sec-tyres-detail">
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-semibold">Tyres — Brand &amp; size</h3>
                <span class="chip-muted">{{ car()!.inspection.tyres.tyreSize }}</span>
              </div>
              <table class="tbl">
                <thead><tr><th>Position</th><th>Brand</th><th>Status</th></tr></thead>
                <tbody>
                  <tr><td>Front Right</td><td>{{ car()!.inspection.tyres.frontRightBrand }}</td><td><span [class]="checkChip(car()!.inspection.tyres.frontRightStatus)">{{ stateLabel(car()!.inspection.tyres.frontRightStatus) }}</span></td></tr>
                  <tr><td>Front Left</td><td>{{ car()!.inspection.tyres.frontLeftBrand }}</td><td><span [class]="checkChip(car()!.inspection.tyres.frontLeftStatus)">{{ stateLabel(car()!.inspection.tyres.frontLeftStatus) }}</span></td></tr>
                  <tr><td>Rear Right</td><td>{{ car()!.inspection.tyres.rearRightBrand }}</td><td><span [class]="checkChip(car()!.inspection.tyres.rearRightStatus)">{{ stateLabel(car()!.inspection.tyres.rearRightStatus) }}</span></td></tr>
                  <tr><td>Rear Left</td><td>{{ car()!.inspection.tyres.rearLeftBrand }}</td><td><span [class]="checkChip(car()!.inspection.tyres.rearLeftStatus)">{{ stateLabel(car()!.inspection.tyres.rearLeftStatus) }}</span></td></tr>
                  <tr><td>Rims</td><td class="text-ink-3">—</td><td><span [class]="checkChip(car()!.inspection.tyres.rimsStatus)">{{ stateLabel(car()!.inspection.tyres.rimsStatus) }}</span></td></tr>
                  <tr><td>Wheel Caps</td><td class="text-ink-3">—</td><td><span [class]="checkChip(car()!.inspection.tyres.wheelCapsStatus)">{{ stateLabel(car()!.inspection.tyres.wheelCapsStatus) }}</span></td></tr>
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- ============ DENT MAP ============ -->
        @if (tab() === 'dent') {
          <div class="space-y-5 animate-fade-in">
            <div class="card p-5">
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-semibold">Dent map</h3>
                <span class="chip-muted">{{ car()!.inspection.dentMap.markers.length }} marker(s)</span>
              </div>
              <p class="text-sm text-ink-2 mb-4">{{ car()!.inspection.dentMap.notes }}</p>

              <!-- Top-down body diagram -->
              <div class="relative w-full max-w-2xl mx-auto aspect-[2/3] bg-bg-2 rounded-2xl border border-line overflow-hidden">
                <!-- Simple stylized body -->
                <svg viewBox="0 0 200 300" class="absolute inset-0 w-full h-full opacity-90">
                  <defs>
                    <linearGradient id="bodyG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="#1d1d27" />
                      <stop offset="100%" stop-color="#16161d" />
                    </linearGradient>
                  </defs>
                  <rect x="35" y="20" width="130" height="260" rx="40" fill="url(#bodyG)" stroke="#2a2a36" stroke-width="1.5" />
                  <rect x="55" y="50" width="90" height="50" rx="6" fill="#2a2a36" />
                  <rect x="55" y="200" width="90" height="60" rx="6" fill="#2a2a36" />
                  <line x1="35" y1="140" x2="165" y2="140" stroke="#2a2a36" stroke-width="1.2" />
                  <line x1="35" y1="160" x2="165" y2="160" stroke="#2a2a36" stroke-width="1.2" />
                  <text x="100" y="35" fill="#5b5b6b" font-size="6" text-anchor="middle">FRONT</text>
                  <text x="100" y="296" fill="#5b5b6b" font-size="6" text-anchor="middle">REAR</text>
                </svg>

                @for (m of car()!.inspection.dentMap.markers; track m.panel + '-' + m.x; let i = $index) {
                  <button
                    class="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 flex items-center justify-center text-[11px] font-bold animate-pulse-soft"
                    [style.left.%]="m.x * 100"
                    [style.top.%]="m.y * 100"
                    [style.background]="severityBg(m.severity)"
                    [style.borderColor]="severityFg(m.severity)"
                    [style.color]="severityFg(m.severity)"
                    [title]="m.panel + ' — ' + m.severity"
                  >
                    {{ i + 1 }}
                  </button>
                }
              </div>

              @if (car()!.inspection.dentMap.markers.length > 0) {
                <table class="tbl mt-4">
                  <thead><tr><th>#</th><th>Panel</th><th>Severity</th><th>Note</th></tr></thead>
                  <tbody>
                    @for (m of car()!.inspection.dentMap.markers; track m.panel + '-' + m.x; let i = $index) {
                      <tr>
                        <td>{{ i + 1 }}</td>
                        <td class="font-medium">{{ m.panel }}</td>
                        <td><span [class]="severityChipClass(m.severity)" class="capitalize">{{ m.severity }}</span></td>
                        <td class="text-ink-2">{{ m.note }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        }

        <!-- ============ SPECIFICATION ============ -->
        @if (tab() === 'specification') {
          <div class="space-y-5 animate-fade-in">
            <div class="card p-5">
              <h3 class="font-semibold mb-4">Specification</h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="text-xs text-ink-2">Boot Space</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.bootSpaceL + ' L'" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Displacement</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.displacementCc + ' cc'" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Engine CC</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.engineCc" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Engine Type</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.engineType" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Fuel Economy (km/L)</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.fuelEconomyKmpl" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Seating Capacity</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.seatingCapacity" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Drivetrain</label>
                  <input class="input mt-1" [value]="car()!.inspection.specification.drivetrain" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Transmission</label>
                  <input class="input mt-1 capitalize" [value]="car()!.transmission" disabled />
                </div>
                <div>
                  <label class="text-xs text-ink-2">Body Type</label>
                  <input class="input mt-1" [value]="car()!.bodyType" disabled />
                </div>
              </div>
            </div>
          </div>
        }

        <!-- ============ TOP FEATURES & FEATURES ============ -->
        @if (tab() === 'features') {
          <div class="space-y-5 animate-fade-in">
            <div class="card p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-semibold">Top features</h3>
                <span class="chip-muted">{{ car()!.inspection.topFeatures.length }} selected</span>
              </div>
              <div class="flex flex-wrap gap-2">
                @for (f of car()!.inspection.topFeatures; track f) {
                  <span class="chip-info">
                    <app-icon name="sparkles" [size]="11" />
                    {{ f }}
                  </span>
                }
              </div>
            </div>

            <div class="grid md:grid-cols-2 gap-5">
              <div class="card p-5">
                <h3 class="font-semibold mb-1">Comfort &amp; Convenience</h3>
                <p class="text-xs text-ink-2 mb-4">{{ comfortRows().filter(toggleOn).length }} of {{ comfortRows().length }} present</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  @for (r of comfortRows(); track r.label) {
                    <div class="flex items-center gap-2 px-3 py-2 rounded-lg" [class.bg-bg-2]="r.on" [class.opacity-50]="!r.on">
                      <span class="w-4 h-4 rounded border flex items-center justify-center"
                        [class.bg-ok]="r.on" [class.border-ok]="r.on" [class.border-line]="!r.on">
                        @if (r.on) { <app-icon name="check" [size]="10" /> }
                      </span>
                      <span class="text-sm" [class.text-ink-1]="r.on" [class.text-ink-3]="!r.on">{{ r.label }}</span>
                    </div>
                  }
                </div>
              </div>

              <div class="card p-5">
                <h3 class="font-semibold mb-1">Safety</h3>
                <p class="text-xs text-ink-2 mb-4">{{ safetyRows().filter(toggleOn).length }} of {{ safetyRows().length }} present</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  @for (r of safetyRows(); track r.label) {
                    <div class="flex items-center gap-2 px-3 py-2 rounded-lg" [class.bg-bg-2]="r.on" [class.opacity-50]="!r.on">
                      <span class="w-4 h-4 rounded border flex items-center justify-center"
                        [class.bg-ok]="r.on" [class.border-ok]="r.on" [class.border-line]="!r.on">
                        @if (r.on) { <app-icon name="check" [size]="10" /> }
                      </span>
                      <span class="text-sm" [class.text-ink-1]="r.on" [class.text-ink-3]="!r.on">{{ r.label }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class CarDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private cars = inject(CarService);
  private auth = inject(AuthService);

  isAdmin = this.auth.isAdmin;
  carId = signal<string>('');

  car = computed(() => this.cars.byId(this.carId()));

  tab = signal<TabKey>('overview');
  tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'images', label: 'Images' },
    { key: 'inspection', label: 'Inspection Report' },
    { key: 'dent', label: 'Dent Map' },
    { key: 'specification', label: 'Specification' },
    { key: 'features', label: 'Top Features' }
  ];

  states: CheckScore[] = ['not_checked', 'passed', 'warning', 'failed'];

  galleryFilter = signal<GalleryCategory>('all');
  editPrice = signal<number | null>(null);

  categories: GalleryCategory[] = ['all', 'exterior', 'interior', 'engine', 'odometer', 'document'];

  filteredPhotos = computed(() => {
    const c = this.car();
    if (!c) return [];
    return this.galleryFilter() === 'all' ? c.photos : c.photos.filter((p) => p.category === this.galleryFilter());
  });

  totalChecks = computed(() => {
    const c = this.car();
    if (!c) return 0;
    return c.inspection.sections.reduce((sum, s) => sum + s.checks.length, 0);
  });

  counts = computed(() => {
    const out: Record<CheckScore, number> = { not_checked: 0, passed: 0, warning: 0, failed: 0 };
    const c = this.car();
    if (!c) return out;
    for (const sec of c.inspection.sections) {
      for (const chk of sec.checks) out[chk.score]++;
    }
    return out;
  });

  comfortRows = computed<FeatureRow[]>(() => {
    const c = this.car();
    if (!c) return [];
    const f = c.inspection.comfort;
    return [
      { label: 'Leather Seats', on: f.leatherSeats },
      { label: 'Push Start Button', on: f.pushStartButton },
      { label: 'Keyless Entry', on: f.keylessEntry },
      { label: 'Remote Start', on: f.remoteStart },
      { label: 'Ambient Lighting', on: f.ambientLighting },
      { label: 'Power Seats', on: f.powerSeats },
      { label: 'Memory Seats', on: f.memorySeats },
      { label: 'Massage Seats', on: f.massageSeats },
      { label: 'Heated / Cooled Seats', on: f.heatedCooledSeats },
      { label: 'Lumbar Support', on: f.lumbarSupport },
      { label: 'Soft Close Door', on: f.softCloseDoor },
      { label: 'Power Folding Mirrors', on: f.powerFoldingMirrors },
      { label: 'Electric Running Board', on: f.electricRunningBoard },
      { label: 'Hands Free Liftgate', on: f.handsFreeLiftgate }
    ];
  });

  safetyRows = computed<FeatureRow[]>(() => {
    const c = this.car();
    if (!c) return [];
    const f = c.inspection.safety;
    return [
      { label: 'LED Headlights', on: f.ledHeadlights },
      { label: 'Fog Lights', on: f.fogLights },
      { label: 'Blind Spot Monitor', on: f.blindSpotMonitor },
      { label: 'Lane Keep Assist', on: f.laneKeepAssist },
      { label: 'Brake Assist', on: f.brakeAssist },
      { label: 'Collision Warning System', on: f.collisionWarningSystem },
      { label: 'Sunroof', on: f.sunroof },
      { label: 'Panoramic Sunroof', on: f.panoramicSunroof }
    ];
  });

  activeFeatureCount = computed(() => {
    const a = this.comfortRows().filter((r) => r.on).length;
    const b = this.safetyRows().filter((r) => r.on).length;
    return a + b;
  });

  canSavePrice = computed(() => {
    const c = this.car();
    return this.isAdmin() && c != null && this.editPrice() != null && this.editPrice() !== c.listPriceSar;
  });

  toggleOn(r: FeatureRow): boolean {
    return r.on;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((p) => {
      this.carId.set(p.get('id') ?? '');
      this.galleryFilter.set('all');
      this.editPrice.set(null);
      this.tab.set('overview');
    });
  }

  setCategory(c: GalleryCategory): void {
    this.galleryFilter.set(c);
  }

  countCat(c: GalleryCategory): number {
    const photos = this.car()?.photos ?? [];
    return c === 'all' ? photos.length : photos.filter((p) => p.category === c).length;
  }

  setScore(_secKey: string, _name: string, _state: CheckScore): void {
    // Wired in production to PATCH the score; left as a no-op in local mode for demo safety.
  }

  scoreColor(pct: number): string {
    if (pct >= 80) return '#22c55e';
    if (pct >= 60) return '#f59e0b';
    return '#ef4444';
  }

  checkChip(s: CheckScore): string {
    return s === 'passed' ? 'chip-ok' : s === 'warning' ? 'chip-warn' : s === 'failed' ? 'chip-err' : 'chip-muted';
  }

  stateLabel(s: CheckScore): string {
    return s === 'not_checked' ? 'Not Checked' : s === 'passed' ? 'Passed' : s === 'warning' ? 'Warning' : 'Failed';
  }

  severityBg(sev: 'minor' | 'moderate' | 'major'): string {
    return sev === 'major' ? 'rgba(239,68,68,0.18)' : sev === 'moderate' ? 'rgba(245,158,11,0.18)' : 'rgba(59,130,246,0.18)';
  }

  severityFg(sev: 'minor' | 'moderate' | 'major'): string {
    return sev === 'major' ? '#ef4444' : sev === 'moderate' ? '#f59e0b' : '#3b82f6';
  }

  severityChipClass(sev: 'minor' | 'moderate' | 'major'): string {
    return sev === 'major' ? 'chip-err' : sev === 'moderate' ? 'chip-warn' : 'chip-info';
  }

  moveTo(stage: InspectionStage): void {
    if (!this.isAdmin() || !this.car()) return;
    this.cars.setStage(this.car()!.id, stage);
  }

  savePrice(): void {
    const c = this.car();
    const next = this.editPrice();
    if (!c || next == null) return;
    this.cars.updatePrice(c.id, next);
    if (c.inspectionStage === 'published') {
      this.cars.setStage(c.id, 'reviewed');
    }
    this.editPrice.set(null);
  }
}
