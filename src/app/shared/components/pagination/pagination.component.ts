import { Component, computed, input, output } from '@angular/core';

/**
 * Zero-based pagination control shared by every admin list page
 * (Users, Subscriptions, Subscription Requests, Redemption Codes,
 * Support, FAQ, AI Spending reservations/periods).
 */
@Component({
  selector: 'forma-pagination',
  standalone: true,
  template: `
    <div class="pagination">
      <span class="pagination__info">
        Page {{ page() + 1 }} of {{ Math.max(totalPages(), 1) }} · {{ totalItems() }} total
      </span>
      <div class="pagination__controls">
        <button
          type="button"
          class="btn btn-secondary"
          [disabled]="page() <= 0"
          (click)="pageChange.emit(page() - 1)"
        >
          Previous
        </button>
        <button
          type="button"
          class="btn btn-secondary"
          [disabled]="page() + 1 >= totalPages()"
          (click)="pageChange.emit(page() + 1)"
        >
          Next
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .pagination {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: var(--forma-space-3);
        padding-top: var(--forma-space-3);
        font-size: 13px;
        color: var(--forma-text-muted);
      }
      .pagination__controls {
        display: flex;
        gap: var(--forma-space-2);
      }
    `,
  ],
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalItems = input<number>(0);
  readonly pageChange = output<number>();

  protected readonly Math = Math;
}
