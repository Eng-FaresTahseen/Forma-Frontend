import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  AiSpendOverview,
  PeriodsFilters,
  ReservationsFilters,
  ReservationView,
  ScopeState,
} from '../models/ai-spend.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

/** Read-only: the backend exposes no budget-editing endpoints. */
@Injectable({ providedIn: 'root' })
export class AiSpendService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);
  private get url(): string {
    return `${this.config.apiBaseUrl}/api/admin/ai-spend`;
  }

  overview(): Observable<AiSpendOverview> {
    return this.http.get<AiSpendOverview>(`${this.url}/overview`);
  }

  periods(filters: PeriodsFilters): Observable<PageOf<ScopeState>> {
    return this.http.get<PageOf<ScopeState>>(`${this.url}/periods`, { params: buildHttpParams({ ...filters }) });
  }

  reservations(filters: ReservationsFilters): Observable<PageOf<ReservationView>> {
    return this.http.get<PageOf<ReservationView>>(`${this.url}/reservations`, {
      params: buildHttpParams({ ...filters }),
    });
  }
}
