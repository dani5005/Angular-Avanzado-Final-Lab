import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { TareaService } from '../../../services/tarea.service';
import { UsuarioService } from '../../../services/usuario.service';
import { NotificacionService } from '../../../services/notificacion.service';
import { TareaUtilitiesService } from '../../../services/tarea-utilities.service';
import { Tarea } from '../../../models/tarea.model';
import { ESTADOS_TAREA, PRIORIDADES_TAREA } from '../../../constants/app.constants';

/**
 * Componente de vista readonly del detalle de una tarea.
 * Muestra todos los datos, computed signals de estado y permite navegar al usuario.
 */
@Component({
  selector: 'app-detalle-tarea',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detalle-tarea.component.html',
  styleUrl: './detalle-tarea.component.scss'
})
export class DetalleTareaComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tareaService = inject(TareaService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly utilidades = inject(TareaUtilitiesService);

  protected readonly tarea = signal<Tarea | null>(null);
  protected readonly cargando = signal(true);
  protected readonly noEncontrada = signal(false);

  protected readonly ESTADOS_TAREA = ESTADOS_TAREA;
  protected readonly PRIORIDADES_TAREA = PRIORIDADES_TAREA;

  /** Computed: usuario asignado a la tarea. */
  protected readonly usuarioAsignado = computed(() => {
    const id = this.tarea()?.usuarioAsignadoId;
    if (!id) return null;
    return this.usuarioService.usuarios().find(u => u.id === id) ?? null;
  });

  /** Computed: indica si la tarea está vencida. */
  protected readonly esVencida = computed(() => {
    const t = this.tarea();
    return t ? this.utilidades.esTareaVencida(t) : false;
  });

  /** Computed: indica si la tarea es urgente. */
  protected readonly esUrgente = computed(() => {
    const t = this.tarea();
    return t ? this.utilidades.esTareaUrgente(t) : false;
  });

  /** Computed: días restantes hasta vencimiento. */
  protected readonly diasRestantes = computed(() => {
    const t = this.tarea();
    return t ? this.utilidades.calcularDiasRestantes(t) : null;
  });

  /** Computed: texto descriptivo del tiempo restante. */
  protected readonly textoDias = computed(() => {
    const dias = this.diasRestantes();
    if (dias === null) return null;
    if (dias < 0) return `Vencida hace ${Math.abs(dias)} día${Math.abs(dias) !== 1 ? 's' : ''}`;
    if (dias === 0) return 'Vence hoy';
    return `${dias} día${dias !== 1 ? 's' : ''} restante${dias !== 1 ? 's' : ''}`;
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.noEncontrada.set(true);
      this.cargando.set(false);
      return;
    }
    const id = parseInt(idParam, 10);
    if (!Number.isInteger(id) || id <= 0) {
      this.notificacionService.mostrarError('ID de tarea inválido.');
      this.router.navigate(['/tareas']);
      return;
    }

    this.tareaService.obtenerTarea(id).subscribe({
      next: (tarea) => {
        this.tarea.set(tarea);
        this.cargando.set(false);
      },
      error: () => {
        this.noEncontrada.set(true);
        this.cargando.set(false);
      }
    });
  }
}
