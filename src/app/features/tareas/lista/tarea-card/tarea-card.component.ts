import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Tarea } from '../../../../models/tarea.model';
import { ESTADOS_TAREA, PRIORIDADES_TAREA } from '../../../../constants/app.constants';
import { TareaUtilitiesService } from '../../../../services/tarea-utilities.service';
import { inject } from '@angular/core';

/**
 * Componente de tarjeta individual para mostrar el resumen de una tarea.
 * Emite eventos para las acciones de ver, editar y eliminar.
 */
@Component({
  selector: 'app-tarea-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tarea-card.component.html',
  styleUrl: './tarea-card.component.scss'
})
export class TareaCardComponent {

  private readonly utilidades = inject(TareaUtilitiesService);

  /** Tarea a mostrar en la tarjeta. */
  readonly tarea = input.required<Tarea>();

  /** Nombre del usuario asignado (calculado externamente). */
  readonly nombreUsuario = input<string>('—');

  /** Evento emitido cuando el usuario hace clic en "Ver". */
  readonly onVer = output<Tarea>();

  /** Evento emitido cuando el usuario hace clic en "Editar". */
  readonly onEditar = output<Tarea>();

  /** Evento emitido cuando el usuario hace clic en "Eliminar". */
  readonly onEliminar = output<Tarea>();

  protected readonly ESTADOS_TAREA = ESTADOS_TAREA;
  protected readonly PRIORIDADES_TAREA = PRIORIDADES_TAREA;

  /**
   * Indica si la tarea está vencida.
   * @returns `true` si la tarea ha superado su fecha de vencimiento.
   */
  get esVencida(): boolean {
    return this.utilidades.esTareaVencida(this.tarea());
  }

  /**
   * Indica si la tarea tiene prioridad urgente o alta.
   * @returns `true` si la tarea es urgente.
   */
  get esUrgente(): boolean {
    return this.utilidades.esTareaUrgente(this.tarea());
  }

  /**
   * Días restantes hasta la fecha de vencimiento.
   * @returns Número de días o null si no tiene fecha.
   */
  get diasRestantes(): number | null {
    return this.utilidades.calcularDiasRestantes(this.tarea());
  }

  /**
   * Texto a mostrar sobre días restantes o vencida.
   * @returns Cadena descriptiva del tiempo restante.
   */
  get textoDias(): string {
    const dias = this.diasRestantes;
    if (dias === null) return '';
    if (dias < 0) return `Vencida hace ${Math.abs(dias)} día${Math.abs(dias) !== 1 ? 's' : ''}`;
    if (dias === 0) return 'Vence hoy';
    return `${dias} día${dias !== 1 ? 's' : ''} restante${dias !== 1 ? 's' : ''}`;
  }
}
