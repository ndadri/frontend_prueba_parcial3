import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TokenService } from '../../services/token.service';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-admin.component.html',
  styleUrls: ['./dashboard-admin.component.css']
})
export class DashboardAdminComponent implements OnInit {

  // ─── Estado de la UI ────────────────────────────────────────────────────────
  vistaActiva: 'ordenes' | 'nuevo-usuario' | 'nuevo-equipo' | 'nueva-orden' | 'equipos' = 'ordenes';
  username = '';
  cargando = false;
  modoEdicion = false;
  equipoEdicionId: number | null = null;

  // ─── Datos del Negocio ──────────────────────────────────────────────────────
  ordenes: any[] = [];
  clientes: any[] = [];
  tecnicos: any[] = [];
  equipos: any[] = [];

  // ─── Formularios ────────────────────────────────────────────────────────────
  usuarioForm!: FormGroup;
  equipoForm!: FormGroup;
  ordenForm!: FormGroup;

  // ─── Mensajes de Respuesta ──────────────────────────────────────────────────
  usuarioExito = '';
  usuarioError = '';
  equipoExito = '';
  equipoError = '';
  ordenExito = '';
  ordenError = '';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private authService: AuthService,
    private tokenService: TokenService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.username = this.tokenService.obtenerUsername() ?? 'Administrador';
    this.cargarDatosDashboard();
    this.inicializarFormularios();
  }

  // ─── Carga de Datos ────────────────────────────────────────────────────────
  cargarDatosDashboard(): void {
    this.cargando = true;
    this.cargarOrdenes();
    this.cargarClientes();
    this.cargarTecnicos();
    this.cargarEquipos();
  }

  cargarOrdenes(): void {
    this.http.get<any[]>('http://localhost:8080/api/ordenes').subscribe({
      next: (data) => {
        this.ordenes = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar órdenes:', err);
        this.cargando = false;
      }
    });
  }

  cargarClientes(): void {
    this.http.get<any[]>('http://localhost:8080/api/clientes').subscribe({
      next: (data) => this.clientes = data,
      error: (err) => console.error('Error al cargar clientes:', err)
    });
  }

  cargarTecnicos(): void {
    this.http.get<any[]>('http://localhost:8080/api/tecnicos').subscribe({
      next: (data) => this.tecnicos = data,
      error: (err) => console.error('Error al cargar técnicos:', err)
    });
  }

  cargarEquipos(): void {
    this.http.get<any[]>('http://localhost:8080/api/equipos').subscribe({
      next: (data) => this.equipos = data,
      error: (err) => console.error('Error al cargar equipos:', err)
    });
  }

  // ─── Inicialización de Formularios ─────────────────────────────────────────
  inicializarFormularios(): void {
    this.usuarioForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rol: ['TECNICO', Validators.required]
    });

    this.equipoForm = this.fb.group({
      nombre: ['', Validators.required],
      modelo: ['', Validators.required],
      numeroSerie: ['', Validators.required],
      ubicacion: ['', Validators.required],
      clienteId: ['', Validators.required]
    });

    this.ordenForm = this.fb.group({
      equipoId: ['', Validators.required],
      tipo: ['PREVENTIVO', Validators.required],
      prioridad: ['MEDIA', Validators.required],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      tecnicoId: ['']
    });
  }

  // ─── Getters de Validación ──────────────────────────────────────────────────
  get u_username() { return this.usuarioForm.get('username')!; }
  get u_password() { return this.usuarioForm.get('password')!; }

  get e_nombre() { return this.equipoForm.get('nombre')!; }
  get e_modelo() { return this.equipoForm.get('modelo')!; }
  get e_numeroSerie() { return this.equipoForm.get('numeroSerie')!; }
  get e_ubicacion() { return this.equipoForm.get('ubicacion')!; }
  get e_clienteId() { return this.equipoForm.get('clienteId')!; }

  get o_equipoId() { return this.ordenForm.get('equipoId')!; }
  get o_descripcion() { return this.ordenForm.get('descripcion')!; }

  // ─── Envíos de Formularios ──────────────────────────────────────────────────
  crearUsuario(): void {
    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    this.usuarioExito = '';
    this.usuarioError = '';

    this.http.post('http://localhost:8080/api/usuarios', this.usuarioForm.value).subscribe({
      next: (res: any) => {
        this.usuarioExito = `Usuario "${res.username}" con rol "${res.rol}" creado exitosamente.`;
        this.usuarioForm.reset({ rol: 'TECNICO' });
        this.cargarTecnicos(); // Recargar si es técnico
      },
      error: (err) => {
        this.usuarioError = err.error?.error || 'Error al crear usuario.';
      }
    });
  }

  crearEquipo(): void {
    if (this.equipoForm.invalid) {
      this.equipoForm.markAllAsTouched();
      return;
    }

    this.equipoExito = '';
    this.equipoError = '';

    const body = {
      ...this.equipoForm.value,
      clienteId: Number(this.equipoForm.value.clienteId)
    };

    if (this.modoEdicion && this.equipoEdicionId) {
      this.http.put(`http://localhost:8080/api/equipos/${this.equipoEdicionId}`, body).subscribe({
        next: (res: any) => {
          this.equipoExito = `Equipo "${res.nombre}" actualizado exitosamente.`;
          this.cancelarEdicion();
          this.cargarEquipos();
        },
        error: (err) => {
          this.equipoError = err.error?.error || 'Error al actualizar el equipo.';
        }
      });
    } else {
      this.http.post('http://localhost:8080/api/equipos', body).subscribe({
        next: (res: any) => {
          this.equipoExito = `Equipo "${res.nombre}" registrado exitosamente.`;
          this.equipoForm.reset();
          this.cargarEquipos(); // Recargar equipos para selector de órdenes
        },
        error: (err) => {
          this.equipoError = err.error?.error || 'Error al registrar el equipo.';
        }
      });
    }
  }

  iniciarEdicion(equipo: any): void {
    this.modoEdicion = true;
    this.equipoEdicionId = equipo.id;
    this.equipoForm.patchValue({
      nombre: equipo.nombre,
      modelo: equipo.modelo,
      numeroSerie: equipo.numeroSerie,
      ubicacion: equipo.ubicacion,
      clienteId: equipo.clienteId
    });
    this.cambiarVista('nuevo-equipo');
  }

  cancelarEdicion(): void {
    this.modoEdicion = false;
    this.equipoEdicionId = null;
    this.equipoForm.reset();
    this.cambiarVista('equipos');
  }

  crearOrden(): void {
    if (this.ordenForm.invalid) {
      this.ordenForm.markAllAsTouched();
      return;
    }

    this.ordenExito = '';
    this.ordenError = '';

    const body = {
      equipoId: Number(this.ordenForm.value.equipoId),
      tecnicoId: this.ordenForm.value.tecnicoId ? Number(this.ordenForm.value.tecnicoId) : null,
      tipo: this.ordenForm.value.tipo,
      descripcion: this.ordenForm.value.descripcion,
      prioridad: this.ordenForm.value.prioridad
    };

    this.http.post('http://localhost:8080/api/ordenes', body).subscribe({
      next: (res: any) => {
        this.ordenExito = `Orden #${res.id} creada exitosamente con estado "${res.estado}".`;
        this.ordenForm.reset({ tipo: 'PREVENTIVO', prioridad: 'MEDIA' });
        this.cargarOrdenes(); // Recargar tabla general de órdenes
      },
      error: (err) => {
        this.ordenError = err.error?.error || 'Error al crear la orden de trabajo.';
      }
    });
  }

  // ─── Helpers de UI ──────────────────────────────────────────────────────────
  cambiarVista(vista: 'ordenes' | 'nuevo-usuario' | 'nuevo-equipo' | 'nueva-orden' | 'equipos'): void {
    this.vistaActiva = vista;
    this.limpiarMensajes();
    if (vista !== 'nuevo-equipo') {
      this.modoEdicion = false;
      this.equipoEdicionId = null;
      this.equipoForm.reset();
    }
  }

  limpiarMensajes(): void {
    this.usuarioExito = '';
    this.usuarioError = '';
    this.equipoExito = '';
    this.equipoError = '';
    this.ordenExito = '';
    this.ordenError = '';
  }

  getPrioridadClass(prioridad: string): string {
    const mapa: Record<string, string> = {
      ALTA: 'badge-alta',
      MEDIA: 'badge-media',
      BAJA: 'badge-baja'
    };
    return mapa[prioridad] ?? '';
  }

  getEstadoClass(estado: string): string {
    const mapa: Record<string, string> = {
      PENDIENTE: 'badge-pendiente',
      EN_PROCESO: 'badge-proceso',
      COMPLETADA: 'badge-completada'
    };
    return mapa[estado] ?? '';
  }

  getNombreTecnico(tecnicoId: any): string {
    if (!tecnicoId) return 'Sin asignar';
    const tecnico = this.tecnicos.find(t => t.id === Number(tecnicoId));
    return tecnico ? tecnico.nombre : `Técnico #${tecnicoId}`;
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}
