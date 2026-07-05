import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/veiculos', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/auth/cadastro/cadastro').then((m) => m.Cadastro),
  },
  {
    path: 'mfa',
    loadComponent: () => import('./features/auth/mfa/mfa').then((m) => m.Mfa),
  },
  {
    path: 'configuracoes/seguranca',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/configuracoes/seguranca/seguranca').then((m) => m.Seguranca),
  },
  {
    path: 'veiculos',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/veiculos/lista/lista').then((m) => m.VeiculosLista),
  },
  {
    path: 'veiculos/novo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/veiculos/form/form').then((m) => m.VeiculosForm),
  },
  {
    path: 'veiculos/editar/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/veiculos/form/form').then((m) => m.VeiculosForm),
  },
  {
    path: 'usuarios',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/usuarios/lista/lista').then((m) => m.UsuariosLista),
  },
  {
    path: 'usuarios/editar/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/usuarios/form/form').then((m) => m.UsuariosForm),
  },
  { path: '**', redirectTo: '/veiculos' },
];
