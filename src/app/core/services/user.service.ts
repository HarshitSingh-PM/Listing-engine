import { Injectable, signal } from '@angular/core';
import { User, UserRole } from '../models/user.model';
import { SAMPLE_TEAM } from './mock-data';

@Injectable({ providedIn: 'root' })
export class UserService {
  private _users = signal<User[]>([...SAMPLE_TEAM]);
  users = this._users.asReadonly();

  add(user: Omit<User, 'id' | 'createdAt' | 'avatarColor'>): void {
    const colors = ['#ff5a1f', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
    const next: User = {
      ...user,
      id: `u-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      createdAt: new Date().toISOString(),
      avatarColor: colors[Math.floor(Math.random() * colors.length)] as string
    };
    this._users.update((arr) => [next, ...arr]);
  }

  setRole(id: string, role: UserRole): void {
    this._users.update((arr) => arr.map((u) => (u.id === id ? { ...u, role } : u)));
  }

  toggleActive(id: string): void {
    this._users.update((arr) => arr.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
  }

  remove(id: string): void {
    this._users.update((arr) => arr.filter((u) => u.id !== id));
  }
}
