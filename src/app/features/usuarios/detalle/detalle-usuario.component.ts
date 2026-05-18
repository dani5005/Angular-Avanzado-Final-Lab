import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../services/usuario.service';
import { TareaService } from '../../../services/tarea.service';
import { TareaUtilitiesService } from '../../../services/tarea-utilities.service';
import { TareasUsuarioListComponent } from '../../tareas/tareas-usuario-list/tareas-usuario-list.component';

/**
 * Componente de perfil detallado de un usuario específico.
 * Muestra información del usuario, sus tareas y estadísticas.
 */
@Component({
  selector: 'app-detalle-usuario',
  standalone: true,
  imports: [CommonModule, RouterLink, TareasUsuarioListComponent],
  templateUrl: './detalle-usuario.component.html',
  styleUrl: './detalle-usuario.component.scss'
})
export class DetalleUsuarioComponent {

  private readonly usuarioService = inject(UsuarioService);
  private readonly tareaService = inject(TareaService);
  private readonly utilidades = inject(TareaUtilitiesService);

  readonly usuarioId = input.required({ transform: numberAttribute });

  protected readonly usuario = computed(() =>
    this.usuarioService.usuarios().find(u => u.id === this.usuarioId())
  );

  protected readonly tareasDelUsuario = computed(() =>
    this.tareaService.tareas().filter(t => t.usuarioAsignadoId === this.usuarioId())
  );

  protected readonly estadisticas = computed(() =>
    this.utilidades.calcularEstadisticas(this.tareasDelUsuario())
  );
}
