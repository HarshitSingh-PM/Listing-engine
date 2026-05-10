import { Component, Input } from '@angular/core';

type IconName =
  | 'dashboard'
  | 'bell'
  | 'tag'
  | 'car'
  | 'inspect'
  | 'gear'
  | 'logout'
  | 'search'
  | 'chevron-down'
  | 'chevron-right'
  | 'check'
  | 'close'
  | 'edit'
  | 'trash'
  | 'plus'
  | 'sparkles'
  | 'arrow-up'
  | 'arrow-down'
  | 'arrow-right'
  | 'eye'
  | 'eye-off'
  | 'lock'
  | 'history'
  | 'filter'
  | 'menu'
  | 'play'
  | 'pause'
  | 'archive';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<svg
    [attr.width]="size"
    [attr.height]="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    @switch (name) {
      @case ('dashboard') {
        <g>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </g>
      }
      @case ('bell') {
        <g>
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z" />
          <path d="M10 21a2 2 0 0 0 4 0" />
        </g>
      }
      @case ('tag') {
        <g>
          <path d="M20.59 13.41 12 22l-9-9V3h10l9 9a2 2 0 0 1-1.41 1.41Z" />
          <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" />
        </g>
      }
      @case ('car') {
        <g>
          <path d="M5 17h14M3 12l2-5h14l2 5" />
          <rect x="3" y="12" width="18" height="6" rx="1.5" />
          <circle cx="7.5" cy="18" r="1.5" />
          <circle cx="16.5" cy="18" r="1.5" />
        </g>
      }
      @case ('inspect') {
        <g>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-3.5-3.5" />
          <path d="M9 11h4M11 9v4" />
        </g>
      }
      @case ('gear') {
        <g>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
        </g>
      }
      @case ('logout') {
        <g>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </g>
      }
      @case ('search') {
        <g>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </g>
      }
      @case ('chevron-down') { <path d="m6 9 6 6 6-6" /> }
      @case ('chevron-right') { <path d="m9 6 6 6-6 6" /> }
      @case ('check') { <path d="M5 12.5 10 17l9-10" /> }
      @case ('close') { <path d="M6 6l12 12M18 6 6 18" /> }
      @case ('edit') {
        <g>
          <path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6" />
          <path d="M18.5 2.5a2.12 2.12 0 1 1 3 3L12 15l-4 1 1-4Z" />
        </g>
      }
      @case ('trash') {
        <g>
          <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M19 6 18 20a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        </g>
      }
      @case ('plus') { <path d="M12 5v14M5 12h14" /> }
      @case ('sparkles') {
        <g>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
          <path d="m6 6 2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
        </g>
      }
      @case ('arrow-up') { <path d="M12 19V5M5 12l7-7 7 7" /> }
      @case ('arrow-down') { <path d="M12 5v14M19 12l-7 7-7-7" /> }
      @case ('arrow-right') { <path d="M5 12h14M12 5l7 7-7 7" /> }
      @case ('eye') {
        <g>
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </g>
      }
      @case ('eye-off') {
        <g>
          <path d="M3 3l18 18" />
          <path d="M10.6 6.1A10.9 10.9 0 0 1 12 6c6 0 10 6 10 6a17.7 17.7 0 0 1-3.5 4.3M6.6 6.6A17.7 17.7 0 0 0 2 12s4 6 10 6c1.6 0 3-.3 4.4-.9" />
        </g>
      }
      @case ('lock') {
        <g>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 1 1 8 0v3" />
        </g>
      }
      @case ('history') {
        <g>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l3 2" />
        </g>
      }
      @case ('filter') {
        <path d="M4 5h16l-6 8v6l-4-2v-4Z" />
      }
      @case ('menu') {
        <path d="M4 6h16M4 12h16M4 18h16" />
      }
      @case ('play') {
        <path d="M6 4l14 8-14 8V4Z" />
      }
      @case ('pause') {
        <g>
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </g>
      }
      @case ('archive') {
        <g>
          <rect x="3" y="3" width="18" height="5" rx="1" />
          <path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
          <path d="M10 12h4" />
        </g>
      }
    }
  </svg>`
})
export class IconComponent {
  @Input({ required: true }) name!: IconName;
  @Input() size = 18;
}
