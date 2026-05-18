import { EstadoTarea, PrioridadTarea } from '../models/tarea.model';

/**
 * Configuración visual de un estado de tarea.
 */
export interface ConfigEstadoTarea {
  label: string;
  color: string;
  cssClass: string;
  icon: string;
}

/**
 * Configuración visual de una prioridad de tarea.
 */
export interface ConfigPrioridadTarea {
  label: string;
  color: string;
  cssClass: string;
  icon: string;
}

/**
 * Mapa de configuraciones visuales por estado de tarea.
 */
export const ESTADOS_TAREA: Record<EstadoTarea, ConfigEstadoTarea> = {
  [EstadoTarea.PENDIENTE]: {
    label: 'Pendiente',
    color: '#f59e0b',
    cssClass: 'estado-pendiente',
    icon: '⏳'
  },
  [EstadoTarea.EN_PROGRESO]: {
    label: 'En Progreso',
    color: '#3b82f6',
    cssClass: 'estado-en-progreso',
    icon: '🔄'
  },
  [EstadoTarea.COMPLETADA]: {
    label: 'Completada',
    color: '#10b981',
    cssClass: 'estado-completada',
    icon: '✅'
  },
  [EstadoTarea.CANCELADA]: {
    label: 'Cancelada',
    color: '#ef4444',
    cssClass: 'estado-cancelada',
    icon: '❌'
  }
};

/**
 * Mapa de configuraciones visuales por prioridad de tarea.
 */
export const PRIORIDADES_TAREA: Record<PrioridadTarea, ConfigPrioridadTarea> = {
  [PrioridadTarea.BAJA]: {
    label: 'Baja',
    color: '#6b7280',
    cssClass: 'prioridad-baja',
    icon: '🔽'
  },
  [PrioridadTarea.MEDIA]: {
    label: 'Media',
    color: '#f59e0b',
    cssClass: 'prioridad-media',
    icon: '➡️'
  },
  [PrioridadTarea.ALTA]: {
    label: 'Alta',
    color: '#f97316',
    cssClass: 'prioridad-alta',
    icon: '🔼'
  },
  [PrioridadTarea.URGENTE]: {
    label: 'Urgente',
    color: '#ef4444',
    cssClass: 'prioridad-urgente',
    icon: '🚨'
  }
};

/** Tiempo de debounce para búsquedas en milisegundos. */
export const DEBOUNCE_TIME_MS = 300;

/** Número de elementos por página por defecto. */
export const ITEMS_POR_PAGINA = 10;

/** Número máximo de caracteres para el título de una tarea. */
export const MAX_TITULO_TAREA = 100;

/** Número mínimo de caracteres para el título de una tarea. */
export const MIN_TITULO_TAREA = 3;
