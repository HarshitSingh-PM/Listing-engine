import { Component, Input, computed } from '@angular/core';
import { CarStatus, InspectionStage } from '@core/models/car.model';

@Component({
  selector: 'app-status-pill',
  standalone: true,
  template: `<span [class]="cls()">
    <span class="w-1.5 h-1.5 rounded-full animate-pulse-soft" [style.background]="dotColor()"></span>
    {{ label() }}
  </span>`
})
export class StatusPillComponent {
  @Input() status?: CarStatus;
  @Input() stage?: InspectionStage;

  cls = computed(() => {
    const v = this.status ?? this.stage;
    if (v === 'live' || v === 'published') return 'chip-ok';
    if (v === 'reserved' || v === 'reviewed') return 'chip-info';
    if (v === 'sold_out') return 'chip-muted';
    if (v === 'draft') return 'chip-warn';
    if (v === 'deactivated') return 'chip-warn';
    if (v === 'deleted') return 'chip-err';
    return 'chip-muted';
  });

  dotColor = computed(() => {
    const v = this.status ?? this.stage;
    if (v === 'live' || v === 'published') return '#22c55e';
    if (v === 'reserved' || v === 'reviewed') return '#3b82f6';
    if (v === 'sold_out') return '#8a8a9a';
    if (v === 'draft' || v === 'deactivated') return '#f59e0b';
    if (v === 'deleted') return '#ef4444';
    return '#8a8a9a';
  });

  label = computed(() => {
    const v = this.status ?? this.stage ?? '';
    return v.replace('_', ' ');
  });
}
