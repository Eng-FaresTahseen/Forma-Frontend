import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SupportService } from '../../../../core/services/support.service';
import { PageOf } from '../../../../core/models/common.models';
import {
  AdminTicketView,
  SupportSummary,
  TicketCategory,
  TicketStatus,
} from '../../../../core/models/support.models';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-ticket-list',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, SlicePipe],
  templateUrl: './ticket-list.component.html',
})
export class TicketListComponent {
  private readonly support = inject(SupportService);

  protected readonly summaryState = signal<LoadState>('loading');
  protected readonly summary = signal<SupportSummary | null>(null);

  protected status: TicketStatus | '' = '';
  protected category: TicketCategory | '' = '';
  protected unreadByAdmin = false;
  protected awaitingAdmin = false;

  protected readonly state = signal<LoadState>('loading');
  protected readonly result = signal<PageOf<AdminTicketView> | null>(null);
  protected readonly page = signal(0);
  protected readonly size = 20;

  constructor() {
    this.loadSummary();
    this.load();
  }

  loadSummary(): void {
    this.summaryState.set('loading');
    this.support.getSummary().subscribe({
      next: (res) => {
        this.summary.set(res);
        this.summaryState.set('ready');
      },
      error: () => this.summaryState.set('error'),
    });
  }

  search(): void {
    this.page.set(0);
    this.load();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.support
      .listTickets({
        page: this.page(),
        size: this.size,
        status: this.status || undefined,
        category: this.category || undefined,
        unreadByAdmin: this.unreadByAdmin || undefined,
        awaitingAdmin: this.awaitingAdmin || undefined,
      })
      .subscribe({
        next: (res) => {
          this.result.set(res);
          this.state.set('ready');
        },
        error: () => this.state.set('error'),
      });
  }
}
