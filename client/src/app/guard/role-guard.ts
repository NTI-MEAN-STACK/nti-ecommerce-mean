import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const payload = authService.getPayloadFromToken();
  if (!payload) {
    return router.createUrlTree(['/auth/login']);
  }

  const expectedRole = route.data['role'] as string | undefined;
  if (!expectedRole || payload.role === expectedRole) {
    return true;
  }

  return router.createUrlTree(['/home']);
};
