import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  ActivateTermRequest,
  AdminUserDetailResponse,
  AdminUserListItem,
  AdminUserUsageResponse,
  ChangePlanRequest,
  TermChangeView,
  UserSubscriptionActionRequest,
  UserSubscriptionActionResponse,
  UsersListFilters,
} from '../models/user.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  private get baseUrl(): string {
    return this.config.apiBaseUrl;
  }

  list(filters: UsersListFilters): Observable<PageOf<AdminUserListItem>> {
    const params = buildHttpParams(filters);
    return this.http.get<PageOf<AdminUserListItem>>(`${this.baseUrl}/api/admin/users`, {
      params,
    });
  }

  /** For the support-ticket assignee picker: GET /api/admin/users?role=ADMIN&page=0&size=100 */
  listAdmins(): Observable<PageOf<AdminUserListItem>> {
    return this.list({ role: 'ADMIN', page: 0, size: 100 });
  }

  getById(userId: string): Observable<AdminUserDetailResponse> {
    return this.http.get<AdminUserDetailResponse>(
      `${this.baseUrl}/api/admin/users/${userId}`
    );
  }

  getUsage(userId: string, days = 30): Observable<AdminUserUsageResponse> {
    const params = buildHttpParams({ days });
    return this.http.get<AdminUserUsageResponse>(
      `${this.baseUrl}/api/admin/users/${userId}/usage`,
      { params }
    );
  }

  updateSubscription(
    userId: string,
    request: UserSubscriptionActionRequest
  ): Observable<UserSubscriptionActionResponse> {
    return this.http.put<UserSubscriptionActionResponse>(
      `${this.baseUrl}/api/admin/users/${userId}/subscription`,
      request
    );
  }

  activateTerm(userId: string, request: ActivateTermRequest): Observable<TermChangeView> {
    return this.http.post<TermChangeView>(
      `${this.baseUrl}/api/admin/users/${userId}/subscription/activate-term`,
      request
    );
  }

  changePlan(userId: string, request: ChangePlanRequest): Observable<TermChangeView> {
    return this.http.post<TermChangeView>(
      `${this.baseUrl}/api/admin/users/${userId}/subscription/change-plan`,
      request
    );
  }
}
