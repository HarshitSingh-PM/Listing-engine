import { Injectable, computed, signal } from '@angular/core';
import { Car, CarHistoryEntry, CarStatus, InspectionStage } from '../models/car.model';
import { generateCars, generateHistoryFor } from './mock-data';

@Injectable({ providedIn: 'root' })
export class CarService {
  private _cars = signal<Car[]>(generateCars(64));
  private _history = signal<Record<string, CarHistoryEntry[]>>({});

  cars = this._cars.asReadonly();

  byId(id: string): Car | undefined {
    return this._cars().find((c) => c.id === id);
  }

  byStatus(status: CarStatus | 'all') {
    return computed(() =>
      status === 'all' ? this._cars() : this._cars().filter((c) => c.status === status)
    );
  }

  byStage(stage: InspectionStage) {
    return computed(() => this._cars().filter((c) => c.inspectionStage === stage));
  }

  liveCars = computed(() => this._cars().filter((c) => c.status === 'live'));

  setStatus(carId: string, status: CarStatus, actor = 'Harshit Singh'): void {
    this._cars.update((cars) =>
      cars.map((c) => (c.id === carId ? { ...c, status, updatedAt: new Date().toISOString() } : c))
    );
    this.appendHistory(carId, {
      actorName: actor,
      actorRole: 'Listing',
      action: `Status changed to ${status.replace('_', ' ')}`
    });
  }

  setStage(carId: string, stage: InspectionStage, actor = 'Harshit Singh'): void {
    this._cars.update((cars) =>
      cars.map((c) =>
        c.id === carId ? { ...c, inspectionStage: stage, updatedAt: new Date().toISOString() } : c
      )
    );
    this.appendHistory(carId, {
      actorName: actor,
      actorRole: 'Listing',
      action: `Stage moved to ${stage}`
    });
  }

  updatePrice(carId: string, price: number, actor = 'Harshit Singh'): void {
    this._cars.update((cars) =>
      cars.map((c) => {
        if (c.id !== carId) return c;
        const before = c.listPriceSar;
        return { ...c, listPriceSar: price, updatedAt: new Date().toISOString() };
      })
    );
    this.appendHistory(carId, {
      actorName: actor,
      actorRole: 'Listing',
      action: 'Price updated',
      field: 'listPriceSar',
      after: String(price)
    });
  }

  history(carId: string): CarHistoryEntry[] {
    const cached = this._history()[carId];
    if (cached) return cached;
    const seeded = generateHistoryFor(carId);
    this._history.update((h) => ({ ...h, [carId]: seeded }));
    return seeded;
  }

  private appendHistory(carId: string, entry: Omit<CarHistoryEntry, 'id' | 'carId' | 'at'>): void {
    const list = this.history(carId);
    const next: CarHistoryEntry = {
      id: `${carId}-h-${Date.now()}`,
      carId,
      at: new Date().toISOString(),
      ...entry
    };
    this._history.update((h) => ({ ...h, [carId]: [next, ...list] }));
  }
}
