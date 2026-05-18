import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { TareaService } from '../../../services/tarea.service';
import { UsuarioService } from '../../../services/usuario.service';
import { NotificacionService } from '../../../services/notificacion.service';
import { TareaUtilitiesService } from '../../../services/tarea-utilities.service';
import { Tarea, EstadoTarea, PrioridadTarea } from '../../../models/tarea.model';
import { ESTADOS_TAREA, PRIORIDADES_TAREA } from '../../../constants/app.constants';
import { TareaCardComponent } from './tarea-card/tarea-card.component';

/**
 * Componente principal de listado de tareas.
 * Implementa filtrado reactivo, búsqueda con debounce y paginación.
 */
@Component({
  selector: 'app-lista-tareas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TareaCardComponent],
  templateUrl: './lista-tareas.component.html',
  styleUrl: './lista-tareas.component.scss'
})
export class ListaTareasComponent implements OnInit {

  private readonly tareaService = inject(TareaService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly utilidades = inject(TareaUtilitiesService);
  private readonly router = inject(Router);

  // ─── Estado de filtros ────────────────────────────────────────────────────
  protected readonly filtroBusqueda = signal('');
  protected readonly filtroEstado = signal<EstadoTarea | ''>('');
  protected readonly filtroPrioridad = signal<PrioridadTarea | ''>('');
  protected readonly filtroUsuario = signal<number | ''>('');
  protected readonly paginaActual = signal(1);
  protected readonly cargando = signal(false);
  protected readonly confirmandoEliminar = signal<number | null>(null);

  // ─── Opciones de filtro ───────────────────────────────────────────────────
  protected readonly estados = Object.values(EstadoTarea);
  protected readonly prioridades = Object.values(PrioridadTarea);
  protected readonly EstadoTarea = EstadoTarea;
  protected readonly ESTADOS_TAREA = ESTADOS_TAREA;
  protected readonly PRIORIDADES_TAREA = PRIORIDADES_TAREA;

  protected readonly usuarios = this.usuarioService.usuarios;

  protected readonly ITEMS_POR_PAGINA = 6;

  // ─── Búsqueda con debounce ────────────────────────────────────────────────
  private readonly busquedaSubject = new Subject<string>();

  constructor() {
    this.busquedaSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed()
    ).subscribe(valor => {
      this.filtroBusqueda.set(valor);
      this.paginaActual.set(1);
    });
  }

  // ─── Computed: tareas filtradas y paginadas ───────────────────────────────

  /** Tareas después de aplicar todos los filtros activos. */
  protected readonly tareasFiltradas = computed(() => {
    const busqueda = this.filtroBusqueda().toLowerCase().trim();
    const estado = this.filtroEstado();
    const prioridad = this.filtroPrioridad();
    const usuarioId = this.filtroUsuario();

    return this.utilidades.ordenarTareas(
      this.tareaService.tareas().filter(tarea => {
        const coincideBusqueda = !busqueda ||
          tarea.titulo.toLowerCase().includes(busqueda) ||
          (tarea.descripcion?.toLowerCase().includes(busqueda) ?? false);

        const coincideEstado = !estado || tarea.estado === estado;
        const coincidePrioridad = !prioridad || tarea.prioridad === prioridad;
        const coincideUsuario = !usuarioId || tarea.usuarioAsignadoId === Number(usuarioId);

        return coincideBusqueda && coincideEstado && coincidePrioridad && coincideUsuario;
      })
    );
  });

  /** Total de páginas disponibles según los filtros activos. */
  protected readonly totalPaginas = computed(() =>
    Math.ceil(this.tareasFiltradas().length / this.ITEMS_POR_PAGINA) || 1
  );

  /** Tareas de la página actual. */
  protected readonly tareasPaginadas = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.ITEMS_POR_PAGINA;
    return this.tareasFiltradas().slice(inicio, inicio + this.ITEMS_POR_PAGINA);
  });

  /** Array de números de página para la paginación. */
  protected readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );

  ngOnInit(): void {
    this.cargando.set(true);
    setTimeout(() => this.cargando.set(false), 200);
  }

  // ─── Eventos ──────────────────────────────────────────────────────────────

  /**
   * Actualiza el término de búsqueda con debounce.
   * @param valor - Texto ingresado por el usuario.
   */
  onBusqueda(valor: string): void {
    this.busquedaSubject.next(valor);
  }

  /**
   * Cambia el filtro de estado y resetea la paginación.
   * @param estado - Estado a filtrar o '' para todos.
   */
  onFiltroEstado(estado: EstadoTarea | ''): void {
    this.filtroEstado.set(estado);
    this.paginaActual.set(1);
  }

  /**
   * Cambia el filtro de prioridad y resetea la paginación.
   * @param prioridad - Prioridad a filtrar o '' para todas.
   */
  onFiltroPrioridad(prioridad: PrioridadTarea | ''): void {
    this.filtroPrioridad.set(prioridad);
    this.paginaActual.set(1);
  }

  /**
   * Cambia el filtro de usuario y resetea la paginación.
   * @param usuarioId - ID del usuario a filtrar o '' para todos.
   */
  onFiltroUsuario(usuarioId: number | ''): void {
    this.filtroUsuario.set(usuarioId);
    this.paginaActual.set(1);
  }

  /**
   * Navega a la página indicada.
   * @param pagina - Número de página destino.
   */
  irAPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas()) {
      this.paginaActual.set(pagina);
    }
  }

  /**
   * Limpia todos los filtros activos y muestra todos los datos.
   */
  limpiarFiltros(): void {
    this.filtroBusqueda.set('');
    this.filtroEstado.set('');
    this.filtroPrioridad.set('');
    this.filtroUsuario.set('');
    this.paginaActual.set(1);
    this.busquedaSubject.next('');
  }

  /** Comprueba si hay algún filtro activo. */
  protected get hayFiltrosActivos(): boolean {
    return !!(
      this.filtroBusqueda() ||
      this.filtroEstado() ||
      this.filtroPrioridad() ||
      this.filtroUsuario()
    );
  }

  /**
   * Muestra el diálogo de confirmación para eliminar una tarea.
   * @param id - ID de la tarea a eliminar.
   */
  solicitarEliminar(id: number): void {
    this.confirmandoEliminar.set(id);
  }

  /** Cancela la eliminación en curso. */
  cancelarEliminar(): void {
    this.confirmandoEliminar.set(null);
  }

  /**
   * Confirma y ejecuta la eliminación de la tarea.
   * @param id - ID de la tarea a eliminar.
   */
  confirmarEliminar(id: number): void {
    this.tareaService.eliminarTarea(id).subscribe({
      next: () => {
        this.notificacionService.mostrarExito('Tarea eliminada correctamente.');
        this.confirmandoEliminar.set(null);
        if (this.tareasPaginadas().length === 0 && this.paginaActual() > 1) {
          this.paginaActual.update(p => p - 1);
        }
      },
      error: () => {
        this.notificacionService.mostrarError('Error al eliminar la tarea.');
        this.confirmandoEliminar.set(null);
      }
    });
  }

  /**
   * Navega al formulario de edición de la tarea indicada.
   * @param tarea - Tarea a editar.
   */
  editarTarea(tarea: Tarea): void {
    this.router.navigate(['/tareas/formulario', tarea.id]);
  }

  /**
   * Navega al detalle de la tarea indicada.
   * @param tarea - Tarea a ver.
   */
  verTarea(tarea: Tarea): void {
    this.router.navigate(['/tareas/detalle', tarea.id]);
  }

  /**
   * Devuelve el nombre completo del usuario asignado a una tarea, o '-'.
   * @param usuarioId - ID del usuario asignado.
   * @returns Nombre completo o '-'.
   */
  obtenerNombreUsuario(usuarioId: number | undefined): string {
    if (!usuarioId) return '—';
    const u = this.usuarios().find(u => u.id === usuarioId);
    return u ? `${u.nombre} ${u.apellido}` : '—';
  }
}
