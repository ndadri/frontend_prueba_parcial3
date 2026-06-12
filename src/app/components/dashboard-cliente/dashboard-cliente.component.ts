import { Component, OnInit }    from '@angular/core';
import { CommonModule }         from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router }               from '@angular/router';
import { EquipoService, Equipo } from '../../services/equipo.service';
import { OrdenService }          from '../../services/orden.service';
import { TokenService }          from '../../services/token.service';
import { AuthService }           from '../../services/auth.service';

/**
 * DashboardClienteComponent — Panel del cliente empresarial.
 *
 * SRP: gestiona la vista del cliente que combina:
 *   1. Listado de equipos (GET /api/equipos/cliente/{id})
 *   2. Formulario de nueva orden de trabajo (POST /api/ordenes)
 *
 * Delega las llamadas HTTP a EquipoService y OrdenService.
 */
@Component({
  selector:    'app-dashboard-cliente',
  standalone:  true,
  imports:     [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-cliente.component.html',
  styleUrls:   ['./dashboard-cliente.component.css']
})
export class DashboardClienteComponent implements OnInit {

  // ── Estado de equipos ──────────────────────────────────────────────────────
  equipos:         Equipo[]  = [];
  equiposCargando            = false;
  equiposError               = '';

  // ── Formulario de nueva orden ──────────────────────────────────────────────
  ordenForm!:      FormGroup;
  ordenEnviando              = false;
  ordenExito                 = '';
  ordenError                 = '';

  // ── Datos del usuario ──────────────────────────────────────────────────────
  username        = '';
  clienteId       = 1; // En producción, se extrae del JWT payload

  // ── Vista activa ───────────────────────────────────────────────────────────
  vistaActiva     : 'equipos' | 'nueva-orden' = 'equipos';

  constructor(
    private fb:           FormBuilder,
    private equipoService:EquipoService,
    private ordenService: OrdenService,
    private tokenService: TokenService,
    private authService:  AuthService,
    private router:       Router
  ) {}

  ngOnInit(): void {
    this.username = this.tokenService.obtenerUsername() ?? 'Cliente';

    // Extraer clienteId del payload JWT (claim sub o id)
    const payload = this.tokenService.decodificarPayload();
    if (payload?.['clienteId']) {
      this.clienteId = payload['clienteId'];
    }

    this.cargarEquipos();
    this.inicializarFormulario();
  }

  // ── Carga de equipos ───────────────────────────────────────────────────────

  cargarEquipos(): void {
    this.equiposCargando = true;
    this.equiposError    = '';

    this.equipoService.obtenerEquiposPorCliente(this.clienteId).subscribe({
      next: (data) => {
        this.equipos         = data;
        this.equiposCargando = false;
      },
      error: (err) => {
        this.equiposError    = err.error?.error
          ?? 'No se pudieron cargar los equipos. Verifique su sesión.';
        this.equiposCargando = false;
      }
    });
  }

  // ── Formulario de nueva orden ──────────────────────────────────────────────

  inicializarFormulario(): void {
    this.ordenForm = this.fb.group({
      equipoId:   ['', Validators.required],
      tipo:       ['CORRECTIVO', Validators.required],
      prioridad:  ['MEDIA',      Validators.required],
      descripcion:['',           [Validators.required, Validators.minLength(10)]]
    });
  }

  get equipoId()    { return this.ordenForm.get('equipoId')!; }
  get tipo()        { return this.ordenForm.get('tipo')!; }
  get prioridad()   { return this.ordenForm.get('prioridad')!; }
  get descripcion() { return this.ordenForm.get('descripcion')!; }

  enviarOrden(): void {
    if (this.ordenForm.invalid) {
      this.ordenForm.markAllAsTouched();
      return;
    }

    this.ordenEnviando = true;
    this.ordenExito    = '';
    this.ordenError    = '';

    const datos = {
      equipoId:   Number(this.ordenForm.value.equipoId),
      tecnicoId:  null,
      tipo:       this.ordenForm.value.tipo,
      descripcion:this.ordenForm.value.descripcion,
      prioridad:  this.ordenForm.value.prioridad
    };

    this.ordenService.crearOrden(datos).subscribe({
      next: (respuesta) => {
        this.ordenEnviando = false;
        this.ordenExito    = `Orden #${respuesta.id} registrada con estado "${respuesta.estado}".`;
        this.ordenForm.reset({ tipo: 'CORRECTIVO', prioridad: 'MEDIA' });
      },
      error: (err) => {
        this.ordenEnviando = false;
        this.ordenError    = err.error?.error ?? 'Error al registrar la orden. Intente nuevamente.';
      }
    });
  }

  // ── Helpers de UI ──────────────────────────────────────────────────────────

  cambiarVista(vista: 'equipos' | 'nueva-orden'): void {
    this.vistaActiva = vista;
    this.ordenExito  = '';
    this.ordenError  = '';
  }

  getPrioridadClass(prioridad: string): string {
    const mapa: Record<string, string> = {
      ALTA:  'badge-alta',
      MEDIA: 'badge-media',
      BAJA:  'badge-baja'
    };
    return mapa[prioridad] ?? '';
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}
