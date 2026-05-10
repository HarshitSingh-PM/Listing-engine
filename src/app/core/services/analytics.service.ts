import { Injectable, computed, inject } from '@angular/core';
import { CarService } from './car.service';

export interface DailySeries {
  labels: string[];
  listed: number[];
  inspected: number[];
}

export interface TeamPerformance {
  name: string;
  team: string;
  count: number;
  avgTatHours: number;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private cars = inject(CarService);

  kpis = computed(() => {
    const all = this.cars.cars();
    return {
      live: all.filter((c) => c.status === 'live').length,
      reserved: all.filter((c) => c.status === 'reserved').length,
      soldOut: all.filter((c) => c.status === 'sold_out').length,
      deactivated: all.filter((c) => c.status === 'deactivated').length,
      deleted: all.filter((c) => c.status === 'deleted').length,
      pendingPublish: all.filter((c) => c.inspectionStage === 'reviewed').length,
      pendingInspection: all.filter((c) => c.inspectionStage === 'draft').length,
      avgDaysInInventory: Math.round(
        all.filter((c) => c.status === 'live').reduce((s, c) => s + c.daysInInventory, 0) /
          Math.max(1, all.filter((c) => c.status === 'live').length)
      )
    };
  });

  dailySeries = computed<DailySeries>(() => {
    const labels: string[] = [];
    const listed: number[] = [];
    const inspected: number[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      listed.push(3 + Math.floor(Math.random() * 9));
      inspected.push(4 + Math.floor(Math.random() * 11));
    }
    return { labels, listed, inspected };
  });

  inspectorPerformance = computed<TeamPerformance[]>(() => {
    const map = new Map<string, { count: number; tat: number[] }>();
    for (const c of this.cars.cars()) {
      const cur = map.get(c.inspector) ?? { count: 0, tat: [] };
      cur.count += 1;
      cur.tat.push(6 + Math.random() * 30);
      map.set(c.inspector, cur);
    }
    return [...map.entries()]
      .map(([name, v]) => ({
        name,
        team: 'Inspection',
        count: v.count,
        avgTatHours: Math.round(v.tat.reduce((a, b) => a + b, 0) / v.tat.length)
      }))
      .sort((a, b) => b.count - a.count);
  });

  listerPerformance = computed<TeamPerformance[]>(() => {
    const map = new Map<string, { count: number; tat: number[] }>();
    for (const c of this.cars.cars()) {
      const cur = map.get(c.listingOwner) ?? { count: 0, tat: [] };
      cur.count += 1;
      cur.tat.push(2 + Math.random() * 12);
      map.set(c.listingOwner, cur);
    }
    return [...map.entries()]
      .map(([name, v]) => ({
        name,
        team: 'Listing',
        count: v.count,
        avgTatHours: Math.round(v.tat.reduce((a, b) => a + b, 0) / v.tat.length)
      }))
      .sort((a, b) => b.count - a.count);
  });
}
