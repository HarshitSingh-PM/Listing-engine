import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '@core/services/user.service';
import { AuthService } from '@core/auth/auth.service';
import { User, UserRole } from '@core/models/user.model';
import { IconComponent } from '@shared/components/icon.component';
import { AvatarComponent } from '@shared/components/avatar.component';
import { RoleBadgeComponent } from '@shared/components/role-badge.component';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, IconComponent, AvatarComponent, RoleBadgeComponent, RelativeTimePipe],
  template: `
    <div class="space-y-5 animate-fade-in">
      <!-- Tabs -->
      <div class="card p-1.5 inline-flex gap-1">
        @for (t of tabs; track t.key) {
          <button
            (click)="tab.set(t.key)"
            class="px-3.5 py-2 text-sm rounded-md transition-all"
            [class.bg-bg-2]="tab() === t.key"
            [class.text-ink-0]="tab() === t.key"
            [class.text-ink-2]="tab() !== t.key"
          >
            {{ t.label }}
          </button>
        }
      </div>

      @if (tab() === 'users') {
        <div class="grid lg:grid-cols-[1fr_360px] gap-5">
          <div class="card overflow-hidden">
            <div class="flex items-center justify-between p-4">
              <div>
                <h3 class="font-semibold">Team members</h3>
                <p class="text-xs text-ink-2">{{ users().length }} users · {{ adminCount() }} admins</p>
              </div>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"><app-icon name="search" [size]="16" /></span>
                <input class="input pl-9" [(ngModel)]="search" placeholder="Search…" />
              </div>
            </div>
            <table class="tbl">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Team</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (u of filtered(); track u.id) {
                  <tr class="animate-fade-in">
                    <td>
                      <div class="flex items-center gap-3">
                        <app-avatar [name]="u.name" [color]="u.avatarColor" [size]="34" />
                        <div>
                          <div class="font-medium">{{ u.name }}</div>
                          <div class="text-xs text-ink-3">{{ u.email }}</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="chip-muted capitalize">{{ u.team }}</span></td>
                    <td>
                      <select
                        class="input py-1 text-xs"
                        [ngModel]="u.role"
                        (ngModelChange)="setRole(u, $event)"
                      >
                        <option value="admin">admin</option>
                        <option value="viewer">viewer</option>
                      </select>
                    </td>
                    <td>
                      <button
                        class="chip"
                        [class.chip-ok]="u.active"
                        [class.chip-muted]="!u.active"
                        (click)="toggle(u)"
                      >
                        <span class="w-1.5 h-1.5 rounded-full" [class.bg-ok]="u.active" [class.bg-ink-3]="!u.active"></span>
                        {{ u.active ? 'Active' : 'Inactive' }}
                      </button>
                    </td>
                    <td class="text-ink-2">{{ u.createdAt | relativeTime }}</td>
                    <td>
                      <div class="flex justify-end">
                        <button class="btn-ghost text-xs" (click)="remove(u)">
                          <app-icon name="trash" [size]="14" /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Add user -->
          <div class="card p-5 self-start">
            <div class="flex items-center gap-2 mb-1">
              <app-icon name="plus" />
              <h3 class="font-semibold">Add team member</h3>
            </div>
            <p class="text-xs text-ink-2 mb-4">New users receive an email invite (stub in local mode).</p>
            <form (submit)="$event.preventDefault(); add()" class="space-y-3">
              <div>
                <label class="text-xs text-ink-2">Full name</label>
                <input class="input mt-1" [(ngModel)]="form.name" name="name" placeholder="e.g. Sara Al-Dosari" required />
              </div>
              <div>
                <label class="text-xs text-ink-2">Email</label>
                <input class="input mt-1" [(ngModel)]="form.email" name="email" type="email" placeholder="name@halacarly.com" required />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-xs text-ink-2">Team</label>
                  <select class="input mt-1" [(ngModel)]="form.team" name="team">
                    <option value="listing">Listing</option>
                    <option value="procurement">Procurement</option>
                    <option value="inspection">Inspection</option>
                  </select>
                </div>
                <div>
                  <label class="text-xs text-ink-2">Role</label>
                  <select class="input mt-1" [(ngModel)]="form.role" name="role">
                    <option value="viewer">Viewer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="btn-primary w-full justify-center mt-2">
                <app-icon name="plus" [size]="14" /> Add member
              </button>
            </form>
          </div>
        </div>
      }

      @if (tab() === 'general') {
        <div class="grid md:grid-cols-2 gap-4 max-w-3xl">
          <div class="card p-5">
            <h3 class="font-semibold mb-1">Notification thresholds</h3>
            <p class="text-xs text-ink-2 mb-4">Tune when the portal raises alerts.</p>
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-sm">Inventory aging buckets</span>
                <span class="chip-muted">10 / 30 / 90 days</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm">Price-drift threshold</span>
                <span class="chip-muted">10%</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm">Approval pending alert</span>
                <span class="chip-muted">3 days</span>
              </div>
            </div>
          </div>
          <div class="card p-5">
            <h3 class="font-semibold mb-1">AI pricing</h3>
            <p class="text-xs text-ink-2 mb-4">Switch between local mock and Anthropic API in production.</p>
            <div class="space-y-2 text-sm">
              <div class="flex items-center justify-between">
                <span>Mode</span>
                <span class="chip-warn">local mock</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Model</span>
                <span class="chip-muted">claude-opus-4-7</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Market</span>
                <span class="chip-muted">Saudi Arabia</span>
              </div>
            </div>
          </div>
        </div>
      }

      @if (tab() === 'audit') {
        <div class="card p-5">
          <h3 class="font-semibold mb-1">Audit log</h3>
          <p class="text-xs text-ink-2 mb-4">Audit log integration is wired in production via SQL Server change tracking.</p>
          <div class="text-sm text-ink-2">No entries to show in local mode.</div>
        </div>
      }
    </div>
  `
})
export class SettingsComponent {
  private users$ = inject(UserService);
  private auth = inject(AuthService);

  tab = signal<'users' | 'general' | 'audit'>('users');
  tabs = [
    { key: 'users' as const, label: 'User management' },
    { key: 'general' as const, label: 'General' },
    { key: 'audit' as const, label: 'Audit log' }
  ];

  search = '';
  users = this.users$.users;
  adminCount = computed(() => this.users().filter((u) => u.role === 'admin').length);

  filtered = computed(() => {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  form = {
    name: '',
    email: '',
    team: 'listing' as User['team'],
    role: 'viewer' as UserRole
  };

  setRole(u: User, role: UserRole): void {
    this.users$.setRole(u.id, role);
  }

  toggle(u: User): void {
    this.users$.toggleActive(u.id);
  }

  remove(u: User): void {
    if (u.id === this.auth.user()?.id) return;
    this.users$.remove(u.id);
  }

  add(): void {
    if (!this.form.name || !this.form.email) return;
    this.users$.add({
      name: this.form.name,
      email: this.form.email,
      team: this.form.team,
      role: this.form.role,
      active: true
    });
    this.form = { name: '', email: '', team: 'listing', role: 'viewer' };
  }
}
