import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core/auth/auth.service';
import { IconComponent } from '@shared/components/icon.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div class="min-h-screen grid lg:grid-cols-2">
      <!-- left brand panel -->
      <div class="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-bg-1 via-bg-2 to-bg-1 border-r border-line relative overflow-hidden">
        <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand/10 blur-3xl"></div>
        <div class="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-info/10 blur-3xl"></div>

        <div class="relative">
          <div class="flex items-center gap-3 mb-12">
            <div class="w-11 h-11 rounded-xl bg-brand flex items-center justify-center font-bold text-white shadow-glow text-xl">C</div>
            <div>
              <div class="text-xl font-bold">Carly Portal</div>
              <div class="text-xs text-ink-2">Listing &amp; Procurement Operations</div>
            </div>
          </div>

          <h2 class="text-3xl font-bold leading-tight mb-3">
            One workspace for every car<br />in your inventory.
          </h2>
          <p class="text-ink-2 max-w-md">
            From inspection to pricing to publish, run the entire used-car listing pipeline with role-based access, AI pricing intelligence, and real-time queues.
          </p>

          <div class="grid grid-cols-2 gap-4 mt-10 max-w-md">
            <div class="card p-4">
              <div class="text-2xl font-bold text-brand">64</div>
              <div class="text-xs text-ink-2">Cars in inventory</div>
            </div>
            <div class="card p-4">
              <div class="text-2xl font-bold text-info">AI</div>
              <div class="text-xs text-ink-2">Saudi market pricing</div>
            </div>
            <div class="card p-4">
              <div class="text-2xl font-bold text-ok">3</div>
              <div class="text-xs text-ink-2">Inspection stages</div>
            </div>
            <div class="card p-4">
              <div class="text-2xl font-bold text-warn">RBAC</div>
              <div class="text-xs text-ink-2">Admin / Viewer</div>
            </div>
          </div>
        </div>

        <div class="relative text-xs text-ink-3">© Carly · Riyadh, Saudi Arabia</div>
      </div>

      <!-- right form -->
      <div class="flex items-center justify-center p-8">
        <div class="w-full max-w-sm animate-slide-up">
          <h1 class="text-2xl font-bold mb-1">Sign in</h1>
          <p class="text-sm text-ink-2 mb-8">Use one of the demo profiles below to enter the portal.</p>

          <form (submit)="$event.preventDefault(); submit()" class="space-y-3">
            <div>
              <label class="text-xs uppercase tracking-wide text-ink-2 font-semibold">Email</label>
              <input class="input mt-1" [(ngModel)]="email" name="email" placeholder="you@halacarly.com" />
            </div>
            <div>
              <label class="text-xs uppercase tracking-wide text-ink-2 font-semibold">Password</label>
              <div class="relative">
                <input
                  class="input mt-1 pr-10"
                  [type]="show() ? 'text' : 'password'"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  class="absolute right-2 top-1.5 p-1.5 rounded text-ink-2 hover:text-ink-0"
                  (click)="show.set(!show())"
                >
                  <app-icon [name]="show() ? 'eye-off' : 'eye'" [size]="16" />
                </button>
              </div>
            </div>

            <button type="submit" class="btn-primary w-full justify-center mt-2">
              <app-icon name="lock" [size]="16" />
              Sign in
            </button>
          </form>

          <div class="my-6 flex items-center gap-3">
            <div class="flex-1 h-px bg-line"></div>
            <span class="text-xs text-ink-3 uppercase tracking-wide">or pick a demo profile</span>
            <div class="flex-1 h-px bg-line"></div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <button class="card card-hover p-4 text-left" (click)="loginAs('admin')">
              <div class="text-xs text-ink-3">Demo</div>
              <div class="font-semibold">Admin</div>
              <div class="text-xs text-ink-2 mt-1">Full access to all modules and actions.</div>
            </button>
            <button class="card card-hover p-4 text-left" (click)="loginAs('viewer')">
              <div class="text-xs text-ink-3">Demo</div>
              <div class="font-semibold">Viewer</div>
              <div class="text-xs text-ink-2 mt-1">Read-only across the portal.</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  email = '';
  password = '';
  show = signal(false);

  submit(): void {
    const role = this.email.toLowerCase().includes('viewer') ? 'viewer' : 'admin';
    this.auth.loginAs(role);
  }

  loginAs(role: 'admin' | 'viewer'): void {
    this.auth.loginAs(role);
  }
}
