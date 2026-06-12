import { Injectable } from '@angular/core';
import { HttpClient }  from '@angular/common/http';
import { Router }      from '@angular/router';
import { Observable, tap } from 'rxjs';
import { TokenService }    from './token.service';

export interface LoginRequest  { username: string; password: string; }
export interface LoginResponse { token: string; username: string; rol: string; }

/**
 * AuthService — Responsabilidad Única: comunicación HTTP de autenticación.
 *
 * - Llama a POST /auth/login en el backend.
 * - Delega la persistencia del token a TokenService.
 * - Gestiona la navegación post-login y logout.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly API_URL = 'http://localhost:8080/auth';

  constructor(
    private http:         HttpClient,
    private tokenService: TokenService,
    private router:       Router
  ) {}

  // ── Login ───────────────────────────────────────────────────────────────────

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap(response => {
        // Persistir sesión en localStorage via TokenService
        this.tokenService.guardarSesion(
          response.token,
          response.username,
          response.rol
        );
      })
    );
  }

  // ── Logout ──────────────────────────────────────────────────────────────────

  logout(): void {
    this.tokenService.limpiarSesion();
    this.router.navigate(['/login']);
  }

  // ── Estado de sesión ────────────────────────────────────────────────────────

  estaAutenticado(): boolean {
    return this.tokenService.estaAutenticado();
  }

  obtenerRol(): string | null {
    return this.tokenService.obtenerRol();
  }

  /**
   * Redirige al usuario según su rol después del login.
   * CLIENTE_EMPRESA → /dashboard
   * Otros roles → no tienen acceso REST (mensaje de error)
   */
  redirigirSegunRol(rol: string): void {
    if (rol === 'CLIENTE_EMPRESA') {
      this.router.navigate(['/dashboard']);
    } else if (rol === 'ADMIN_RECEPCIONISTA') {
      this.router.navigate(['/dashboard-admin']);
    }
  }
}
