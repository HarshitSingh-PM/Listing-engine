import { Component, Input } from '@angular/core';
import { UserRole } from '@core/models/user.model';

@Component({
  selector: 'app-role-badge',
  standalone: true,
  template: `<span [class]="role === 'admin' ? 'chip-info' : 'chip-muted'">
    <span class="w-1.5 h-1.5 rounded-full" [class.bg-info]="role === 'admin'" [class.bg-ink-3]="role !== 'admin'"></span>
    {{ role }}
  </span>`
})
export class RoleBadgeComponent {
  @Input({ required: true }) role!: UserRole;
}
