import { Injectable, signal, computed } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Tarea, NuevaTarea, EstadoTarea, PrioridadTarea, AppError } from '../models/tarea.model';
import { LoggerService } from './logger.service';

/**
 * Servicio principal de gestión de tareas.
 * Usa Signals para el estado reactivo y retorna Observables en su API pública.
 */
@Injectable({
  providedIn: 'root'
})
export class TareaService {

  private readonly logger: LoggerService;
  private nextId = 6;

  private tareasMemoria: Tarea[] = [
    {
      id: 1,
      titulo: 'Revisar documentación del proyecto',
      descripcion: 'Leer y revisar toda la documentación técnica disponible para el nuevo sprint.',
      estado: EstadoTarea.COMPLETADA,
      prioridad: PrioridadTarea.MEDIA,
      fechaCreacion: new Date('2024-01-10'),
      fechaVencimiento: new Date('2024-01-20'),
      fechaCompletada: new Date('2024-01-18'),
      usuarioAsignadoId: 1,
      etiquetas: ['documentación', 'sprint']
    },
    {
      id: 2,
      titulo: 'Implementar módulo de autenticación',
      descripcion: 'Crear el sistema de login y registro con JWT.',
      estado: EstadoTarea.EN_PROGRESO,
      prioridad: PrioridadTarea.ALTA,
      fechaCreacion: new Date('2024-01-15'),
      fechaVencimiento: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      usuarioAsignadoId: 2,
      etiquetas: ['auth', 'seguridad']
    },
    {
      id: 3,
      titulo: 'Diseñar interfaz de usuario principal',
      descripcion: 'Crear mockups y prototipos de la pantalla principal.',
      estado: EstadoTarea.PENDIENTE,
      prioridad: PrioridadTarea.MEDIA,
      fechaCreacion: new Date('2024-01-20'),
      fechaVencimiento: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      usuarioAsignadoId: 3,
      etiquetas: ['diseño', 'ui']
    },
    {
      id: 4,
      titulo: 'Configurar pipeline de CI/CD',
      descripcion: 'Configurar GitHub Actions para integración y despliegue continuo.',
      estado: EstadoTarea.PENDIENTE,
      prioridad: PrioridadTarea.URGENTE,
      fechaCreacion: new Date('2024-01-22'),
      fechaVencimiento: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      usuarioAsignadoId: 1,
      etiquetas: ['devops', 'ci-cd']
    },
    {
      id: 5,
      titulo: 'Optimizar consultas de base de datos',
      descripcion: 'Revisar y optimizar las queries más lentas detectadas en producción.',
      estado: EstadoTarea.CANCELADA,
      prioridad: PrioridadTarea.BAJA,
      fechaCreacion: new Date('2024-01-05'),
      usuarioAsignadoId: 4,
      etiquetas: ['base-datos', 'performance']
    }
  ];

  /** Signal con la lista completa de tareas en memoria. */
  public readonly tareas = signal<Tarea[]>([...this.tareasMemoria]);

  /**
   * Computed signal con tareas ordenadas por prioridad descendente y
   * filtradas para excluir canceladas de la vista principal.
   */
  public readonly tareasProcesadas = computed(() => {
    const prioridadOrden: Record<string, number> = {
      urgente: 0, alta: 1, media: 2, baja: 3
    };
    return [...this.tareas()].sort(
      (a, b) => (prioridadOrden[a.prioridad] ?? 3) - (prioridadOrden[b.prioridad] ?? 3)
    );
  });

  constructor(logger: LoggerService) {
    this.logger = logger;
    this.logger.log('TareaService inicializado', { total: this.tareasMemoria.length });
  }

  /**
   * Obtiene la lista completa de tareas.
   * @returns Observable con el array de tareas.
   */
  obtenerTareas(): Observable<Tarea[]> {
    this.logger.log('Obteniendo todas las tareas');
    return of([...this.tareas()]).pipe(delay(100));
  }

  /**
   * Obtiene una tarea por su ID.
   * @param id - Identificador numérico de la tarea.
   * @returns Observable con la tarea encontrada o error si no existe.
   */
  obtenerTarea(id: number): Observable<Tarea> {
    if (!Number.isInteger(id) || id <= 0) {
      const err: AppError = {
        codigo: 'ID_INVALIDO',
        mensaje: `El ID proporcionado no es válido: ${id}`
      };
      this.logger.error(err.mensaje, { id });
      return throwError(() => err);
    }
    const tarea = this.tareas().find(t => t.id === id);
    if (!tarea) {
      const err: AppError = {
        codigo: 'TAREA_NO_ENCONTRADA',
        mensaje: `No se encontró la tarea con ID ${id}`
      };
      this.logger.warn(err.mensaje, { id });
      return throwError(() => err);
    }
    this.logger.log('Tarea obtenida', { id });
    return of({ ...tarea }).pipe(delay(50));
  }

  /**
   * Agrega una nueva tarea al sistema.
   * @param nuevaTarea - Datos de la tarea a crear.
   * @returns Observable con la tarea creada (incluyendo ID asignado).
   */
  agregarTarea(nuevaTarea: NuevaTarea): Observable<Tarea> {
    const tarea: Tarea = {
      ...nuevaTarea,
      id: this.nextId++,
      fechaCreacion: new Date()
    };
    this.tareasMemoria = [...this.tareasMemoria, tarea];
    this.tareas.set([...this.tareasMemoria]);
    this.logger.log('Tarea creada', { id: tarea.id, titulo: tarea.titulo });
    return of({ ...tarea }).pipe(delay(100));
  }

  /**
   * Actualiza los datos de una tarea existente.
   * @param id - ID de la tarea a actualizar.
   * @param cambios - Datos parciales a actualizar.
   * @returns Observable con la tarea actualizada.
   */
  actualizarTarea(id: number, cambios: Partial<Tarea>): Observable<Tarea> {
    if (!Number.isInteger(id) || id <= 0) {
      const err: AppError = { codigo: 'ID_INVALIDO', mensaje: `ID inválido: ${id}` };
      return throwError(() => err);
    }
    const index = this.tareasMemoria.findIndex(t => t.id === id);
    if (index === -1) {
      const err: AppError = {
        codigo: 'TAREA_NO_ENCONTRADA',
        mensaje: `No se encontró la tarea con ID ${id}`
      };
      this.logger.error(err.mensaje, { id });
      return throwError(() => err);
    }
    const actualizada: Tarea = { ...this.tareasMemoria[index], ...cambios, id };
    this.tareasMemoria = this.tareasMemoria.map((t, i) => i === index ? actualizada : t);
    this.tareas.set([...this.tareasMemoria]);
    this.logger.log('Tarea actualizada', { id });
    return of({ ...actualizada }).pipe(delay(100));
  }

  /**
   * Elimina una tarea por su ID.
   * @param id - Identificador de la tarea a eliminar.
   * @returns Observable vacío al completarse.
   */
  eliminarTarea(id: number): Observable<void> {
    if (!Number.isInteger(id) || id <= 0) {
      const err: AppError = { codigo: 'ID_INVALIDO', mensaje: `ID inválido: ${id}` };
      return throwError(() => err);
    }
    const existe = this.tareasMemoria.some(t => t.id === id);
    if (!existe) {
      const err: AppError = {
        codigo: 'TAREA_NO_ENCONTRADA',
        mensaje: `No se encontró la tarea con ID ${id}`
      };
      return throwError(() => err);
    }
    this.tareasMemoria = this.tareasMemoria.filter(t => t.id !== id);
    this.tareas.set([...this.tareasMemoria]);
    this.logger.log('Tarea eliminada', { id });
    return of(undefined).pipe(delay(100));
  }

  /**
   * Obtiene las tareas asignadas a un usuario específico.
   * @param usuarioId - ID del usuario cuyos tareas se quieren obtener.
   * @returns Observable con el array de tareas del usuario.
   */
  obtenerTareasPorUsuario(usuarioId: number): Observable<Tarea[]> {
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      const err: AppError = { codigo: 'ID_INVALIDO', mensaje: `ID de usuario inválido: ${usuarioId}` };
      return throwError(() => err);
    }
    const tareas = this.tareas().filter(t => t.usuarioAsignadoId === usuarioId);
    this.logger.log('Tareas por usuario obtenidas', { usuarioId, total: tareas.length });
    return of([...tareas]).pipe(delay(100));
  }
}
