import { Routes } from '@angular/router';

/**
 * Rutas del módulo de tareas cargadas con lazy loading.
 */
export const TAREAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./lista/lista-tareas.component').then(m => m.ListaTareasComponent),
    title: 'Gestión de Tareas'
  },
  {
    path: 'nuevo',
    loadComponent: () =>
      import('./formulario/formulario-tarea.component').then(m => m.FormularioTareaComponent),
    title: 'Nueva Tarea'
  },
  {
    path: 'formulario/:id',
    loadComponent: () =>
      import('./formulario/formulario-tarea.component').then(m => m.FormularioTareaComponent),
    title: 'Editar Tarea'
  },
  {
    path: 'detalle/:id',
    loadComponent: () =>
      import('./detalle/detalle-tarea.component').then(m => m.DetalleTareaComponent),
    title: 'Detalle de Tarea'
  }
];
