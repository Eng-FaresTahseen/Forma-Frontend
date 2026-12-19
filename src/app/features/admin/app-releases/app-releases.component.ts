import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppReleaseService } from '../../../core/services/app-release.service';
import { AppReleaseView } from '../../../core/models/app-release.models';
import { ToastService } from '../../../shared/components/toast/toast.service';

const SHA256_RE = /^[0-9a-fA-F]{64}$/;

@Component({
  selector: 'forma-admin-app-releases',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-header"><h1>App Releases</h1></div>

    <div class="panel" style="max-width: 640px; gap: var(--forma-space-4);">
      <p>
        Synchronizes the Android release configured on the backend (GitHub). The backend has no
        endpoint to list, edit or delete releases, so only the result of the last sync is shown below.
      </p>
      <label style="display:flex; flex-direction:column; gap:4px;">
        <span class="stat-card__label">Version code (1–2,100,000,000)</span>
        <input type="number" [(ngModel)]="versionCode" />
      </label>
      <label style="display:flex; flex-direction:column; gap:4px;">
        <span class="stat-card__label">Minimum supported version code (0 – version code)</span>
        <input type="number" [(ngModel)]="minimumSupportedVersionCode" />
      </label>
      <label style="display:flex; gap:8px; align-items:center;">
        <input type="checkbox" [(ngModel)]="forceUpdate" /> Force update
      </label>
      <label style="display:flex; flex-direction:column; gap:4px;">
        <span class="stat-card__label">SHA-256 (optional, 64 hex characters)</span>
        <input type="text" maxlength="71" [(ngModel)]="sha256" />
      </label>
      @if (error()) { <div class="error-state">{{ error() }}</div> }
      <div><button class="btn btn-primary" [disabled]="busy()" (click)="submit()">Sync release</button></div>
    </div>

    @if (result(); as r) {
      <div class="panel" style="margin-top: var(--forma-space-5); max-width: 640px;">
        <h2>{{ created() ? 'Release created' : 'Release already up to date' }}</h2>
        <table class="data-table">
          <tbody>
            <tr><td>Name</td><td>{{ r.releaseName }}</td></tr>
            <tr><td>Version</td><td>{{ r.versionName }} ({{ r.versionCode }})</td></tr>
            <tr><td>Asset</td><td>{{ r.assetName }} · {{ r.fileSizeBytes }} bytes</td></tr>
            <tr><td>SHA-256</td><td style="word-break:break-all;">{{ r.sha256 || '—' }} ({{ r.sha256Source || 'n/a' }})</td></tr>
            <tr><td>Min supported</td><td>{{ r.minimumSupportedVersionCode }}</td></tr>
            <tr><td>Force update</td><td>{{ r.forceUpdate ? 'Yes' : 'No' }}</td></tr>
            <tr><td>Published</td><td>{{ r.publishedAt }}</td></tr>
          </tbody>
        </table>
      </div>
    }
  `,
})
export class AppReleasesComponent {
  private readonly service = inject(AppReleaseService);
  private readonly toast = inject(ToastService);

  protected versionCode: number | null = null;
  protected minimumSupportedVersionCode: number | null = 0;
  protected forceUpdate = false;
  protected sha256 = '';

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly result = signal<AppReleaseView | null>(null);
  protected readonly created = signal(false);

  submit(): void {
    this.error.set('');
    const vc = this.versionCode;
    const min = this.minimumSupportedVersionCode;
    const sha = this.sha256.trim();

    if (vc === null || !Number.isInteger(vc) || vc < 1 || vc > 2_100_000_000) {
      this.error.set('Version code must be between 1 and 2,100,000,000.');
      return;
    }
    if (min === null || !Number.isInteger(min) || min < 0 || min > vc) {
      this.error.set('Minimum supported version must be between 0 and the version code.');
      return;
    }
    if (sha && !SHA256_RE.test(sha)) {
      this.error.set('SHA-256 must be 64 hexadecimal characters.');
      return;
    }

    this.busy.set(true);
    this.service
      .sync({
        versionCode: vc,
        minimumSupportedVersionCode: min,
        forceUpdate: this.forceUpdate,
        sha256: sha || null,
      })
      .subscribe({
        next: (res) => {
          this.busy.set(false);
          this.created.set(res.created);
          this.result.set(res.release);
          this.toast.success(res.created ? 'Release synced.' : 'Release already existed.');
        },
        error: (err) => {
          this.busy.set(false);
          this.error.set(err?.error?.message || 'Could not sync the release.');
        },
      });
  }
}
