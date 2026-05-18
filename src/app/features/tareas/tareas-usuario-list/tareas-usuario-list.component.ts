import { Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TareaService } from '../../../services/tarea.service';
import { TareaUtilitiesService } from '../../../services/tarea-utilities.service';
import { Tarea } from '../../../models/tarea.model';
import { ESTADOS_TAREA, PRIORIDADES_TAREA } from '../../../constants/app.constants';

/**
 * Componente que muestra las tareas de un usuario específico con estadísticas.
 * Diseñado para ser incrustado en el perfil de usuario.
 */
@Component({
  selector: 'app-tareas-usuario-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './tareas-usuario-list.component.html',
  styleUrl: './tareas-usuario-list.component.scss'
})
export class TareasUsuarioListComponent {

  private readonly tareaService = inject(TareaService);
  private readonly utilidades = inject(TareaUtilitiesService);

  /** ID del usuario cuyas tareas se van a mostrar. */
  readonly usuarioId = input.required<number>();

  protected readonly ESTADOS_TAREA = ESTADOS_TAREA;
  protected readonly PRIORIDADES_TAREA = PRIORIDADES_TAREA;

  /** Computed: tareas del usuario. */
  protected readonly tareas = computed(() =>
    this.utilidades.ordenarTareas(
      this.tareaService.tareas().filter(t => t.usuarioAsignadoId === this.usuarioId())
    )
  );

  /** Computed: estadísticas del usuario. */
  protected readonly estadisticas = computed(() =>
    this.utilidades.calcularEstadisticas(this.tareas())
  );

  /** Computed: tareas completadas del usuario. */
  protected readonly tareasCompletadas = computed(() =>
    this.tareas().filter(t => t.estado === 'completada')
  );

  /** Computed: tareas pendientes del usuario. */
  protected readonly tareasPendientes = computed(() =>
    this.tareas().filter(t => t.estado === 'pendiente' || t.estado === 'en-progreso')
  );

  /** Computed: tasa de completitud en porcentaje. */
  protected readonly tasaCompletitud = computed(() =>
    this.estadisticas().tasaCompletitud
  );

  /**
   * Verifica si una tarea está vencida.
   * @param tarea - Tarea a evaluar.
   * @returns `true` si está vencida.
   */
  esVencida(tarea: Tarea): boolean {
    return this.utilidades.esTareaVencida(tarea);
  }
}
