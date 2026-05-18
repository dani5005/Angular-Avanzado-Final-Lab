import { Injectable } from '@angular/core';
import { Tarea, EstadisticasTareas, EstadoTarea, PrioridadTarea } from '../models/tarea.model';
import { ESTADOS_TAREA, PRIORIDADES_TAREA } from '../constants/app.constants';

/**
 * Servicio de utilidades puras para operaciones sobre tareas.
 * Todos los métodos son sin efectos secundarios y reutilizables.
 */
@Injectable({
  providedIn: 'root'
})
export class TareaUtilitiesService {

  /**
   * Determina si una tarea está vencida.
   * Una tarea está vencida si tiene fecha de vencimiento, esta fecha ya pasó
   * y la tarea no está completada ni cancelada.
   * @param tarea - La tarea a evaluar.
   * @returns `true` si la tarea está vencida.
   */
  esTareaVencida(tarea: Tarea): boolean {
    if (!tarea.fechaVencimiento) return false;
    if (
      tarea.estado === EstadoTarea.COMPLETADA ||
      tarea.estado === EstadoTarea.CANCELADA
    ) {
      return false;
    }
    return new Date(tarea.fechaVencimiento) < new Date();
  }

  /**
   * Determina si una tarea es urgente.
   * Una tarea es urgente si su prioridad es URGENTE o ALTA.
   * @param tarea - La tarea a evaluar.
   * @returns `true` si la tarea tiene prioridad urgente o alta.
   */
  esTareaUrgente(tarea: Tarea): boolean {
    return (
      tarea.prioridad === PrioridadTarea.URGENTE ||
      tarea.prioridad === PrioridadTarea.ALTA
    );
  }

  /**
   * Calcula los días restantes hasta la fecha de vencimiento.
   * Las tareas sin fecha de vencimiento retornan null.
   * Los valores negativos indican días vencidos.
   * @param tarea - La tarea con fecha de vencimiento.
   * @returns Número de días restantes o null si no hay fecha.
   */
  calcularDiasRestantes(tarea: Tarea): number | null {
    if (!tarea.fechaVencimiento) return null;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const vencimiento = new Date(tarea.fechaVencimiento);
    vencimiento.setHours(0, 0, 0, 0);
    const diffMs = vencimiento.getTime() - hoy.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  }

  /**
   * Retorna la clase CSS asociada al estado de la tarea.
   * @param estado - El estado de la tarea.
   * @returns Nombre de la clase CSS.
   */
  obtenerClaseEstado(estado: EstadoTarea): string {
    return ESTADOS_TAREA[estado]?.cssClass ?? '';
  }

  /**
   * Retorna el icono emoji asociado a la prioridad de la tarea.
   * @param prioridad - La prioridad de la tarea.
   * @returns Emoji icon string.
   */
  obtenerIconoPrioridad(prioridad: PrioridadTarea): string {
    return PRIORIDADES_TAREA[prioridad]?.icon ?? '';
  }

  /**
   * Retorna el color hexadecimal asociado a la prioridad de la tarea.
   * @param prioridad - La prioridad de la tarea.
   * @returns Color en formato hexadecimal.
   */
  obtenerColorPrioridad(prioridad: PrioridadTarea): string {
    return PRIORIDADES_TAREA[prioridad]?.color ?? '#000000';
  }

  /**
   * Ordena un array de tareas por fecha de vencimiento ascendente.
   * Las tareas sin fecha de vencimiento se ubican al final.
   * @param tareas - Array de tareas a ordenar.
   * @returns Nuevo array ordenado (no muta el original).
   */
  ordenarTareas(tareas: Tarea[]): Tarea[] {
    return [...tareas].sort((a, b) => {
      if (!a.fechaVencimiento && !b.fechaVencimiento) return 0;
      if (!a.fechaVencimiento) return 1;
      if (!b.fechaVencimiento) return -1;
      return new Date(a.fechaVencimiento).getTime() - new Date(b.fechaVencimiento).getTime();
    });
  }

  /**
   * Calcula las estadísticas completas de un conjunto de tareas.
   * @param tareas - Array de tareas sobre las que calcular estadísticas.
   * @returns Objeto con estadísticas agregadas.
   */
  calcularEstadisticas(tareas: Tarea[]): EstadisticasTareas {
    const total = tareas.length;
    const completadas = tareas.filter(t => t.estado === EstadoTarea.COMPLETADA).length;
    const pendientes = tareas.filter(t => t.estado === EstadoTarea.PENDIENTE).length;
    const enProgreso = tareas.filter(t => t.estado === EstadoTarea.EN_PROGRESO).length;
    const canceladas = tareas.filter(t => t.estado === EstadoTarea.CANCELADA).length;
    const vencidas = tareas.filter(t => this.esTareaVencida(t)).length;
    const tasaCompletitud = total > 0 ? Math.round((completadas / total) * 100) : 0;

    return { total, completadas, pendientes, enProgreso, canceladas, tasaCompletitud, vencidas };
  }
}
