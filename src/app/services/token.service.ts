import { Injectable } from '@angular/core';

const TOKEN_KEY    = 'techservice_token';
const USERNAME_KEY = 'techservice_username';
const ROL_KEY      = 'techservice_rol';

/**
 * TokenService — Responsabilidad Única: persistencia y lectura del JWT.
 *
 * Almacena en localStorage y expone métodos de lectura/limpieza.
 * NO realiza llamadas HTTP (eso lo hace AuthService).
 */
@Injectable({ providedIn: 'root' })
export class TokenService {

  // ── Almacenamiento ──────────────────────────────────────────────────────────

  guardarSesion(token: string, username: string, rol: string): void {
    localStorage.setItem(TOKEN_KEY,    token);
    localStorage.setItem(USERNAME_KEY, username);
    localStorage.setItem(ROL_KEY,      rol);
  }

  limpiarSesion(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(ROL_KEY);
  }

  // ── Lectura ─────────────────────────────────────────────────────────────────

  obtenerToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  obtenerUsername(): string | null {
    return localStorage.getItem(USERNAME_KEY);
  }

  obtenerRol(): string | null {
    return localStorage.getItem(ROL_KEY);
  }

  // ── Decodificación del payload JWT ──────────────────────────────────────────

  /**
   * Decodifica el payload del JWT sin verificar la firma.
   * Para verificación real, el backend valida la firma en cada request.
   */
  decodificarPayload(): Record<string, any> | null {
    const token = this.obtenerToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1];
      const decodedJson   = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decodedJson);
    } catch {
      return null;
    }
  }

  estaAutenticado(): boolean {
    const token = this.obtenerToken();
    if (!token) return false;

    // Verificar expiración
    const payload = this.decodificarPayload();
    if (!payload?.['exp']) return false;

    return payload['exp'] * 1000 > Date.now();
  }

  tieneRol(rolRequerido: string): boolean {
    return this.obtenerRol() === rolRequerido;
  }
}
