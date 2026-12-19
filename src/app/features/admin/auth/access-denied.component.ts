import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'forma-access-denied',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; text-align:center; padding: 24px;">
      <div class="card" style="max-width:420px;">
        <h1>Access denied</h1>
        <p style="margin-top:12px;">
          This account does not have administrator access to Forma.
        </p>
        <a routerLink="/admin/login" class="btn btn-secondary" style="margin-top:20px;">
          Back to sign in
        </a>
      </div>
    </div>
  `,
})
export class AccessDeniedComponent {}
