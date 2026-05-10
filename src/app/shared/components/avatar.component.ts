import { Component, Input, computed } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `<span
    class="inline-flex items-center justify-center rounded-full font-semibold text-white"
    [style.background]="color"
    [style.width.px]="size"
    [style.height.px]="size"
    [style.fontSize.px]="size * 0.4"
    >{{ initials() }}</span
  >`
})
export class AvatarComponent {
  @Input({ required: true }) name!: string;
  @Input() color = '#3b82f6';
  @Input() size = 32;

  initials = computed(() =>
    this.name
      .split(' ')
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase()
  );
}
