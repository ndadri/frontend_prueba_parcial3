import { Component, OnInit }    from '@angular/core';
import { CommonModule }         from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router }               from '@angular/router';
import { AuthService }          from '../../services/auth.service';

/**
 * LoginComponent — Formulario de autenticación para CLIENTE_EMPRESA.
 *
 * SRP: único propósito de capturar credenciales y delegar
 *      la autenticación a AuthService.
 */
@Component({
  selector:    'app-login',
  standalone:  true,
  imports:     [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls:   ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!:     FormGroup;
  cargando       = false;
  errorMensaje   = '';
  mostrarPassword= false;

  constructor(
    private fb:          FormBuilder,
    private authService: AuthService,
    private router:      Router
  ) {}

  ngOnInit(): void {
    // Si ya está autenticado, redirigir directamente
    if (this.authService.estaAutenticado()) {
      const rol = this.authService.obtenerRol();
      if (rol === 'CLIENTE_EMPRESA') {
        this.router.navigate(['/dashboard']);
      } else if (rol === 'ADMIN_RECEPCIONISTA') {
        this.router.navigate(['/dashboard-admin']);
      }
    }

    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // ── Getters para template ──────────────────────────────────────────────────

  get username() { return this.loginForm.get('username')!; }
  get password() { return this.loginForm.get('password')!; }

  // ── Acciones ───────────────────────────────────────────────────────────────

  togglePassword(): void {
    this.mostrarPassword = !this.mostrarPassword;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando     = true;
    this.errorMensaje = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.cargando = false;
        this.authService.redirigirSegunRol(response.rol);
      },
      error: (err) => {
        this.cargando     = false;
        this.errorMensaje = err.error?.error
          || 'Error de conexión. Verifique que el servidor esté activo.';
      }
    });
  }
}
