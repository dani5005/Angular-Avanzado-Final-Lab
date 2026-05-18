import { Injectable, signal } from '@angular/core';

/**
 * Tipo de notificación soportada por el sistema.
 */
export type TipoNotificacion = 'exito' | 'error' | 'info' | 'advertencia';

/**
 * Interfaz que representa una notificación del sistema.
 */
export interface Notificacion {
  id: string;
  tipo: TipoNotificacion;
  mensaje: string;
  duracion?: number;
}

/**
 * Servicio para gestionar notificaciones tipo toast en la aplicación.
 */
@Injectable({
  providedIn: 'root'
})
export class NotificacionService {

  /** Signal con la lista de notificaciones activas. */
  public readonly notificaciones = signal<Notificacion[]>([]);

  /**
   * Muestra una notificación de éxito.
   * @param mensaje - Texto del mensaje.
   * @param duracion - Duración en ms (por defecto 3000).
   */
  mostrarExito(mensaje: string, duracion = 3000): void {
    this.agregar({ tipo: 'exito', mensaje, duracion });
  }

  /**
   * Muestra una notificación de error.
   * @param mensaje - Texto del mensaje.
   * @param duracion - Duración en ms (por defecto 5000).
   */
  mostrarError(mensaje: string, duracion = 5000): void {
    this.agregar({ tipo: 'error', mensaje, duracion });
  }

  /**
   * Muestra una notificación informativa.
   * @param mensaje - Texto del mensaje.
   * @param duracion - Duración en ms (por defecto 3000).
   */
  mostrarInfo(mensaje: string, duracion = 3000): void {
    this.agregar({ tipo: 'info', mensaje, duracion });
  }

  /**
   * Muestra una notificación de advertencia.
   * @param mensaje - Texto del mensaje.
   * @param duracion - Duración en ms (por defecto 4000).
   */
  mostrarAdvertencia(mensaje: string, duracion = 4000): void {
    this.agregar({ tipo: 'advertencia', mensaje, duracion });
  }

  /**
   * Elimina una notificación por su ID.
   * @param id - Identificador de la notificación a eliminar.
   */
  eliminar(id: string): void {
    this.notificaciones.update(list => list.filter(n => n.id !== id));
  }

  private agregar(notif: Omit<Notificacion, 'id'>): void {
    const id = crypto.randomUUID();
    const nueva: Notificacion = { ...notif, id };
    this.notificaciones.update(list => [...list, nueva]);
    setTimeout(() => this.eliminar(id), notif.duracion ?? 3000);
  }
}
