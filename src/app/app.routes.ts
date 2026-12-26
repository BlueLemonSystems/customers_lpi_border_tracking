import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';
import { AppLayout } from './layout/app-layout/app-layout';
import { PORTAL } from './portal.config';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [guestGuard],
    title: `LPI ${PORTAL.name} | Sign In`,
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  { path: 'sign-in', redirectTo: 'login' },
  // ¿Olvidaste tu contraseña? (públicas; con sesión abierta regresan al inicio)
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    title: `LPI ${PORTAL.name} | Olvidé mi contraseña`,
    loadComponent: () => import('./pages/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
  {
    path: 'reset-password',
    canActivate: [guestGuard],
    title: `LPI ${PORTAL.name} | Nueva contraseña`,
    loadComponent: () => import('./pages/reset-password/reset-password').then((m) => m.ResetPassword),
  },

  // Mismo menú que el portal anterior (Shipment Pendings ahora se llama Shipments): Home, Shipments y Shipment Historical.
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      {
        path: 'starter',
        title: `LPI ${PORTAL.name} | Home`,
        data: { title: 'Home' },
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'shipment_pendings',
        title: `LPI ${PORTAL.name} | Shipments`,
        data: { title: 'Shipments', breadcrumbs: [{ title: 'Shipments' }], status: 'pending' },
        loadComponent: () => import('./features/embarques/embarques-list/embarques-list').then((m) => m.EmbarquesList),
      },
      {
        path: 'shipment_historico',
        title: `LPI ${PORTAL.name} | Shipment Historical`,
        data: { title: 'Shipment Historical', breadcrumbs: [{ title: 'Shipment Historical' }], status: 'completed' },
        loadComponent: () => import('./features/embarques/embarques-list/embarques-list').then((m) => m.EmbarquesList),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
