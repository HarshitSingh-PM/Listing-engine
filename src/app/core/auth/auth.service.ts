import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { User, UserRole } from '../models/user.model';

const STORAGE_KEY = 'carly.session';

const SAMPLE_USERS: User[] = [
  {
    id: 'u-001',
    name: 'Harshit Singh',
    email: 'harshit@halacarly.com',
    role: 'admin',
    team: 'listing',
    avatarColor: '#ff5a1f',
    active: true,
    createdAt: '2025-09-12T08:30:00Z'
  },
  {
    id: 'u-002',
    name: 'Layla Al-Otaibi',
    email: 'layla@halacarly.com',
    role: 'viewer',
    team: 'procurement',
    avatarColor: '#3b82f6',
    active: true,
    createdAt: '2025-10-03T11:20:00Z'
  }
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);

  private _user = signal<User | null>(this.loadStored());

  user = this._user.asReadonly();
  isAuthenticated = computed(() => this._user() !== null);
  role = computed<UserRole | null>(() => this._user()?.role ?? null);
  isAdmin = computed(() => this.role() === 'admin');

  knownUsers(): User[] {
    return SAMPLE_USERS;
  }

  loginAs(role: UserRole): void {
    const user = SAMPLE_USERS.find((u) => u.role === role) ?? SAMPLE_USERS[0];
    this._user.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.router.navigateByUrl('/dashboard');
  }

  logout(): void {
    this._user.set(null);
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigateByUrl('/login');
  }

  private loadStored(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
