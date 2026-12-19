import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Confirms role === "ADMIN" via GET /api/admin/me on every navigation into a
 * guarded admin route. A non-admin (403) session is cleared and the user is
 * sent to an access-denied view. This NEVER trusts a cached/local role claim,
 * per the "frontend guards are UX only" rule in spec section 5.
 */
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const me = await auth.verifyAdmin();

  if (me?.role === 'ADMIN') {
    return true;
  }

  return router.createUrlTree(['/admin/access-denied']);
};
