import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface RuntimeConfig {
  apiBaseUrl: string;
  androidDownloadUrl: string;
}

const FALLBACK_CONFIG: RuntimeConfig = {
  apiBaseUrl: '',
  androidDownloadUrl: '',
};

/**
 * Loads /runtime-config.json once, before the app renders (see app.config.ts
 * APP_INITIALIZER-equivalent provider). Values are public configuration only —
 * never secrets. This is the single source of truth for the API base URL and
 * the Android APK download link, per the project's "Configuration and CORS"
 * requirement.
 */
@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private readonly http = inject(HttpClient);
  private config: RuntimeConfig = FALLBACK_CONFIG;
  private loaded = false;

  async load(): Promise<void> {
    if (this.loaded) return;
    try {
      const config = await firstValueFrom(
        this.http.get<RuntimeConfig>('/runtime-config.json')
      );
      this.config = { ...FALLBACK_CONFIG, ...config };
    } catch {
      // Keep fallback config; the app must still boot (e.g. public pages)
      // even if runtime-config.json is missing or unreachable.
      this.config = FALLBACK_CONFIG;
    } finally {
      this.loaded = true;
    }
  }

  get apiBaseUrl(): string {
    return this.config.apiBaseUrl;
  }

  get androidDownloadUrl(): string | null {
    return this.config.androidDownloadUrl?.trim() || null;
  }
}
