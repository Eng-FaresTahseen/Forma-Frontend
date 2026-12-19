import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  AdminSubscriptionDetailResponse,
  AdminSubscriptionListItem,
  SubscriptionsListFilters,
} from '../models/subscription.models';
import { AdminAuditView } from '../models/user.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  private get baseUrl(): string {
    return this.config.apiBaseUrl;
  }

  list(filters: SubscriptionsListFilters): Observable<PageOf<AdminSubscriptionListItem>> {
    const params = buildHttpParams(filters);
    return this.http.get<PageOf<AdminSubscriptionListItem>>(
      `${this.baseUrl}/api/admin/subscriptions`,
      { params }
    );
  }

  getById(subscriptionId: string): Observable<AdminSubscriptionDetailResponse> {
    return this.http.get<AdminSubscriptionDetailResponse>(
      `${this.baseUrl}/api/admin/subscriptions/${subscriptionId}`
    );
  }

  getUserAudit(
    userId: string,
    page = 0,
    size = 20
  ): Observable<PageOf<AdminAuditView>> {
    const params = buildHttpParams({ page, size });
    return this.http.get<PageOf<AdminAuditView>>(
      `${this.baseUrl}/api/admin/subscriptions/users/${userId}/audit`,
      { params }
    );
  }
}
