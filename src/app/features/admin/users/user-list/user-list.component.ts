import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsersService } from '../../../../core/services/users.service';
import { PageOf } from '../../../../core/models/common.models';
import { AdminUserListItem } from '../../../../core/models/user.models';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-user-list',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, SlicePipe],
  templateUrl: './user-list.component.html',
})
export class UserListComponent {
  private readonly users = inject(UsersService);

  protected q = '';
  protected plan = '';
  protected subscription = '';
  protected role = '';

  protected readonly sort = signal<'createdAt' | 'name' | 'email' | 'subscriptionExpiresAt'>(
    'createdAt'
  );
  protected readonly dir = signal<'ASC' | 'DESC'>('DESC');

  /** Toggles sort direction when the same column is clicked again, per-column. */
  setSort(column: 'createdAt' | 'name' | 'email' | 'subscriptionExpiresAt'): void {
    if (this.sort() === column) {
      this.dir.update((d) => (d === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      this.sort.set(column);
      this.dir.set('ASC');
    }
    this.page.set(0);
    this.load();
  }

  protected readonly state = signal<LoadState>('loading');
  protected readonly result = signal<PageOf<AdminUserListItem> | null>(null);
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
    this.users
      .list({
        page: this.page(),
        size: this.size,
        q: this.q || undefined,
        plan: (this.plan as any) || undefined,
        subscription: (this.subscription as any) || undefined,
        role: (this.role as any) || undefined,
        sort: this.sort(),
        dir: this.dir(),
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
