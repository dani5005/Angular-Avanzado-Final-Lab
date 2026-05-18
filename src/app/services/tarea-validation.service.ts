import { AbstractControl, ValidationErrors } from '@angular/forms';
import { Injectable } from '@angular/core';
import { EstadoTarea } from '../models/tarea.model';

/**
 * Servicio de validaciones reutilizables para formularios de tareas.
 */
@Injectable({
  providedIn: 'root'
})
export class TareaValidationService {

  /**
   * Validador de formulario que comprueba que la fecha de vencimiento sea futura.
   * Retorna null si no hay fecha o si la fecha es futura.
   * @param control - Control del formulario con la fecha.
   * @returns Objeto de error `{ fechaPasada: true }` si la fecha ya pasó, o null.
   */
  validarFechaFutura(control: AbstractControl): ValidationErrors | null {
    const valor = control.value;
    if (!valor) return null;

    const fecha = new Date(valor);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fecha < hoy) {
      return { fechaPasada: true };
    }
    return null;
  }

  /**
   * Validador de formulario que comprueba que si el estado es COMPLETADA,
   * el campo fechaCompletada no esté vacío.
   * @param group - AbstractControl que representa el FormGroup con los campos `estado` y `fechaCompletada`.
   * @returns Objeto de error `{ fechaCompletadaRequerida: true }` o null.
   */
  validarAsignacionEstadoCompletada(group: AbstractControl): ValidationErrors | null {
    const estado = group.get('estado')?.value as EstadoTarea;
    const fechaCompletada = group.get('fechaCompletada')?.value;

    if (estado === EstadoTarea.COMPLETADA && !fechaCompletada) {
      return { fechaCompletadaRequerida: true };
    }
    return null;
  }
}
