import { Injectable, computed, inject, signal } from '@angular/core';
import { CarService } from './car.service';
import { generateNotifications } from './mock-data';
import { AppNotification } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private cars = inject(CarService);
  private _items = signal<AppNotification[]>(generateNotifications(this.cars.cars()));

  items = this._items.asReadonly();
  unreadCount = computed(() => this._items().filter((n) => !n.read).length);

  markAllRead(): void {
    this._items.update((arr) => arr.map((n) => ({ ...n, read: true })));
  }

  markRead(id: string): void {
    this._items.update((arr) => arr.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  remove(id: string): void {
    this._items.update((arr) => arr.filter((n) => n.id !== id));
  }
}
