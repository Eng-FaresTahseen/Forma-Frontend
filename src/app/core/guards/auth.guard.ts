import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Ensures a session exists (restoring it from the stored refresh token if the
 * page was just reloaded) before allowing entry to any /admin/** route other
 * than /admin/login. This is a UX guard only — the backend is the final
 * authorization authority (see admin.guard.ts and spec section 5).
 */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    await auth.restoreSession();
  }

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/admin/login']);
};
