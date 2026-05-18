/**
 * Enumeración de estados posibles de una tarea.
 */
export enum EstadoTarea {
  PENDIENTE = 'pendiente',
  EN_PROGRESO = 'en-progreso',
  COMPLETADA = 'completada',
  CANCELADA = 'cancelada'
}

/**
 * Enumeración de niveles de prioridad de una tarea.
 */
export enum PrioridadTarea {
  BAJA = 'baja',
  MEDIA = 'media',
  ALTA = 'alta',
  URGENTE = 'urgente'
}

/**
 * Interfaz principal que representa una tarea del sistema.
 */
export interface Tarea {
  id: number;
  titulo: string;
  descripcion?: string;
  estado: EstadoTarea;
  prioridad: PrioridadTarea;
  fechaCreacion: Date;
  fechaVencimiento?: Date;
  fechaCompletada?: Date;
  usuarioAsignadoId?: number;
  etiquetas?: string[];
}

/**
 * Interfaz para crear una nueva tarea (sin id ni fechaCreacion).
 */
export interface NuevaTarea {
  titulo: string;
  descripcion?: string;
  estado: EstadoTarea;
  prioridad: PrioridadTarea;
  fechaVencimiento?: Date;
  usuarioAsignadoId?: number;
  etiquetas?: string[];
}

/**
 * Interfaz para errores tipados de la aplicación.
 */
export interface AppError {
  codigo: string;
  mensaje: string;
  detalle?: string;
}

/**
 * Interfaz para las estadísticas de tareas de un usuario.
 */
export interface EstadisticasTareas {
  total: number;
  completadas: number;
  pendientes: number;
  enProgreso: number;
  canceladas: number;
  tasaCompletitud: number;
  vencidas: number;
}
