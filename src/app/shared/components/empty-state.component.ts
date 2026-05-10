import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `<div class="flex flex-col items-center justify-center py-16 px-6 text-center animate-fade-in">
    <div class="w-12 h-12 rounded-full bg-bg-2 border border-line flex items-center justify-center mb-4">
      <span class="text-2xl">{{ icon }}</span>
    </div>
    <h3 class="text-ink-0 font-semibold mb-1">{{ title }}</h3>
    <p class="text-ink-2 text-sm max-w-md">{{ message }}</p>
  </div>`
})
export class EmptyStateComponent {
  @Input() icon = '✨';
  @Input({ required: true }) title!: string;
  @Input() message = '';
}
