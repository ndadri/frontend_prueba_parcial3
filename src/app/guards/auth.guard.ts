import { inject }         from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService }   from '../services/token.service';

/**
 * authGuard — Guard funcional (Angular 17+).
 *
 * Protege rutas verificando:
 *  1. Que el usuario esté autenticado (token válido y no expirado).
 *  2. Que el usuario tenga el rol requerido por la ruta (data.rol).
 *
 * SRP: solo decide si se permite el acceso, delegando la lógica
 *      de token a TokenService.
 */
export const authGuard: CanActivateFn = (route, _state) => {
  const tokenService = inject(TokenService);
  const router       = inject(Router);

  if (!tokenService.estaAutenticado()) {
    router.navigate(['/login']);
    return false;
  }

  // Verificar rol requerido por la ruta (definido en data.rol)
  const rolRequerido: string | undefined = route.data?.['rol'];
  if (rolRequerido && !tokenService.tieneRol(rolRequerido)) {
    router.navigate(['/login']);
    return false;
  }

  return true;
};
