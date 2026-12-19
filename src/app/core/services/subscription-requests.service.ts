import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  AdminRequestView,
  ApproveRequestBody,
  RejectRequestBody,
  SubscriptionRequestFilters,
} from '../models/subscription-request.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class SubscriptionRequestsService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);
  private get url(): string {
    return `${this.config.apiBaseUrl}/api/admin/subscription-requests`;
  }

  list(filters: SubscriptionRequestFilters): Observable<PageOf<AdminRequestView>> {
    return this.http.get<PageOf<AdminRequestView>>(this.url, { params: buildHttpParams({ ...filters }) });
  }

  getById(id: string): Observable<AdminRequestView> {
    return this.http.get<AdminRequestView>(`${this.url}/${id}`);
  }

  approve(id: string, body: ApproveRequestBody): Observable<AdminRequestView> {
    return this.http.post<AdminRequestView>(`${this.url}/${id}/approve`, body);
  }

  reject(id: string, body?: RejectRequestBody): Observable<AdminRequestView> {
    return this.http.post<AdminRequestView>(`${this.url}/${id}/reject`, body ?? {});
  }
}
