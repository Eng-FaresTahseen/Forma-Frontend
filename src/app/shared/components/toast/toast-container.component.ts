import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'forma-toast-container',
  standalone: true,
  template: `
    <div class="forma-toasts">
      @for (item of toast.toasts(); track item.id) {
        <div class="forma-toast" [class]="'forma-toast--' + item.kind">
          <span>{{ item.message }}</span>
          <button type="button" (click)="toast.dismiss(item.id)" aria-label="Dismiss">×</button>
        </div>
      }
    </div>
  `,
  styleUrl: './toast-container.component.scss',
})
export class ToastContainerComponent {
  protected readonly toast = inject(ToastService);
}
