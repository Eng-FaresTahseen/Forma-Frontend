import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import {
  AiAnalyticsFilters,
  AiAnalyticsResponse,
  RegistrationsAnalyticsFilters,
  RegistrationsAnalyticsResponse,
} from '../models/analytics.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  getAiAnalytics(filters: AiAnalyticsFilters = {}): Observable<AiAnalyticsResponse> {
    const params = buildHttpParams(filters);
    return this.http.get<AiAnalyticsResponse>(
      `${this.config.apiBaseUrl}/api/admin/analytics/ai`,
      { params }
    );
  }

  getRegistrations(
    filters: RegistrationsAnalyticsFilters = {}
  ): Observable<RegistrationsAnalyticsResponse> {
    const params = buildHttpParams(filters);
    return this.http.get<RegistrationsAnalyticsResponse>(
      `${this.config.apiBaseUrl}/api/admin/analytics/registrations`,
      { params }
    );
  }
}
