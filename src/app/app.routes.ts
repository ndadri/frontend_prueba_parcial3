import { Routes } from '@angular/router';
import { LoginComponent }           from './components/login/login.component';
import { DashboardClienteComponent } from './components/dashboard-cliente/dashboard-cliente.component';
import { DashboardAdminComponent }   from './components/dashboard-admin/dashboard-admin.component';
import { authGuard }                from './guards/auth.guard';

export const routes: Routes = [
  { path: '',         redirectTo: 'login', pathMatch: 'full' },
  { path: 'login',    component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardClienteComponent,
    canActivate: [authGuard],
    data: { rol: 'CLIENTE_EMPRESA' }
  },
  {
    path: 'dashboard-admin',
    component: DashboardAdminComponent,
    canActivate: [authGuard],
    data: { rol: 'ADMIN_RECEPCIONISTA' }
  },
  { path: '**', redirectTo: 'login' }
];
