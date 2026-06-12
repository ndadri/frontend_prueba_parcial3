import { HttpInterceptorFn } from '@angular/common/http';
import { inject }            from '@angular/core';
import { TokenService }      from '../services/token.service';

/**
 * jwtInterceptor — Interceptor funcional (Angular 17+).
 *
 * SRP: única responsabilidad de adjuntar el Bearer token
 *      en el encabezado Authorization de cada petición HTTP saliente.
 *
 * Registrado en app.config.ts con withInterceptors([jwtInterceptor]).
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const token        = tokenService.obtenerToken();

  if (token) {
    const clonedReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next(clonedReq);
  }

  return next(req);
};
