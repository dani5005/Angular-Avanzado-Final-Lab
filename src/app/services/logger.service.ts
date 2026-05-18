import { Injectable } from '@angular/core';

/**
 * Servicio centralizado de logging para la aplicación.
 * Permite registrar mensajes de distintos niveles con contexto.
 */
@Injectable({
  providedIn: 'root'
})
export class LoggerService {

  private readonly prefix = '[GestionUsuarios]';

  /**
   * Registra un mensaje informativo en la consola.
   * @param message - Mensaje a registrar.
   * @param data - Datos adicionales opcionales.
   */
  log(message: string, data?: unknown): void {
    if (data !== undefined) {
      console.log(`${this.prefix} ℹ️ ${message}`, data);
    } else {
      console.log(`${this.prefix} ℹ️ ${message}`);
    }
  }

  /**
   * Registra una advertencia en la consola.
   * @param message - Mensaje de advertencia.
   * @param data - Datos adicionales opcionales.
   */
  warn(message: string, data?: unknown): void {
    if (data !== undefined) {
      console.warn(`${this.prefix} ⚠️ ${message}`, data);
    } else {
      console.warn(`${this.prefix} ⚠️ ${message}`);
    }
  }

  /**
   * Registra un error en la consola.
   * @param message - Mensaje de error.
   * @param data - Datos adicionales opcionales.
   */
  error(message: string, data?: unknown): void {
    if (data !== undefined) {
      console.error(`${this.prefix} ❌ ${message}`, data);
    } else {
      console.error(`${this.prefix} ❌ ${message}`);
    }
  }
}
