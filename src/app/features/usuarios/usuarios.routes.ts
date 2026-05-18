import { Routes } from '@angular/router';

export const USUARIOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./lista/lista-usuarios.component').then(m => m.ListaUsuariosComponent)
  },
  {
    path: ':usuarioId',
    loadComponent: () =>
      import('./detalle/detalle-usuario.component').then(m => m.DetalleUsuarioComponent)
  }
];
