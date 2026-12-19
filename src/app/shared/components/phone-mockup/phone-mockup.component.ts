import { Component, Input } from '@angular/core';

/**
 * CSS-based phone frame. Pass `src` to show a real screenshot from
 * public/assets/app-screenshots/, or omit it to show the fallback gradient
 * placeholder. Never presents invented mockups as real screenshots.
 */
@Component({
  selector: 'forma-phone-mockup',
  standalone: true,
  template: `
    <div class="phone" [class.phone--lg]="size === 'lg'">
      <div class="phone__notch"></div>
      <div class="phone__screen">
        @if (src) {
          <img [src]="src" [alt]="alt" />
        } @else {
          <div class="phone__fallback">
            <span class="phone__fallback-mark">F</span>
            <span>{{ fallbackLabel }}</span>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './phone-mockup.component.scss',
})
export class PhoneMockupComponent {
  @Input() src: string | null = null;
  @Input() alt = 'Forma app screen';
  @Input() fallbackLabel = 'Screenshot coming soon';
  @Input() size: 'md' | 'lg' = 'md';
}
