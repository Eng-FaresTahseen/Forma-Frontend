import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { DashboardSummary } from '../models/dashboard.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  getSummary(days = 30): Observable<DashboardSummary> {
    const params = buildHttpParams({ days });
    return this.http.get<DashboardSummary>(
      `${this.config.apiBaseUrl}/api/admin/dashboard/summary`,
      { params }
    );
  }
}
