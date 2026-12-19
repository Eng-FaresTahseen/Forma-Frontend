import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { SyncReleaseRequest, SyncReleaseResponse } from '../models/app-release.models';

/** The backend only exposes a sync endpoint: no list/edit/delete exists. */
@Injectable({ providedIn: 'root' })
export class AppReleaseService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  sync(body: SyncReleaseRequest): Observable<SyncReleaseResponse> {
    return this.http.post<SyncReleaseResponse>(
      `${this.config.apiBaseUrl}/api/admin/app-updates/sync`,
      body
    );
  }
}
