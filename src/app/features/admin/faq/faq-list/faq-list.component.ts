import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FaqService } from '../../../../core/services/faq.service';
import { PageOf } from '../../../../core/models/common.models';
import { AdminFaqView, FaqCategory } from '../../../../core/models/faq.models';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-faq-list',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, SlicePipe],
  templateUrl: './faq-list.component.html',
})
export class FaqListComponent {
  private readonly faq = inject(FaqService);
  private readonly toast = inject(ToastService);

  protected category: FaqCategory | '' = '';
  protected active: 'true' | 'false' | '' = '';

  protected readonly state = signal<LoadState>('loading');
  protected readonly result = signal<PageOf<AdminFaqView> | null>(null);
  protected readonly page = signal(0);
  protected readonly size = 20;

  constructor() {
    this.load();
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
    this.faq
      .list({
        page: this.page(),
        size: this.size,
        category: this.category || undefined,
        active: this.active === '' ? undefined : this.active === 'true',
      })
      .subscribe({
        next: (res) => {
          this.result.set(res);
          this.state.set('ready');
        },
        error: () => this.state.set('error'),
      });
  }

  toggleActive(item: AdminFaqView): void {
    this.faq.setActive(item.id, !item.active).subscribe({
      next: () => {
        this.toast.success(item.active ? 'FAQ deactivated.' : 'FAQ activated.');
        this.load();
      },
      error: () => this.toast.error('Could not update this FAQ.'),
    });
  }
}
