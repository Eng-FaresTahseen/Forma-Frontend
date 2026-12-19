import { Component, Input, signal } from '@angular/core';

/**
 * CSS-based phone frame. Pass `src` to show a real screenshot from
 * public/assets/app-screenshots/, or omit it to show the fallback gradient
 * placeholder. If `src` is set but the file fails to load (404), this falls
 * back to the same placeholder instead of showing a broken image icon.
 * Never presents invented mockups as real screenshots.
 */
@Component({
  selector: 'forma-phone-mockup',
  standalone: true,
  template: `
    <div class="phone" [class.phone--lg]="size === 'lg'">
      <div class="phone__notch"></div>
      <div class="phone__screen">
        @if (src && !loadFailed()) {
          <img [src]="src" [alt]="alt" (error)="loadFailed.set(true)" />
        } @else {
          <div class="phone__fallback">
            <img src="assets/brand/forma-icon.png" alt="Forma" class="phone__fallback-mark" width="52" height="52" />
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

  protected loadFailed = signal(false);
}
