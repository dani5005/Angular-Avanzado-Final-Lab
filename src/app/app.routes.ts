import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'usuarios',
    pathMatch: 'full'
  },
  {
    path: 'usuarios',
    loadChildren: () =>
      import('./features/usuarios/usuarios.routes').then(m => m.USUARIOS_ROUTES),
    title: 'Usuarios'
  },
  {
    path: 'tareas',
    loadChildren: () =>
      import('./features/tareas/tareas.routes').then(m => m.TAREAS_ROUTES),
    title: 'Tareas'
  },
  {
    path: '**',
    redirectTo: 'usuarios'
  }
];
