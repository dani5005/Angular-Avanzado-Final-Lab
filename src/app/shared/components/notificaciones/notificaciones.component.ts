import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificacionService } from '../../../services/notificacion.service';

/**
 * Componente que renderiza las notificaciones activas en pantalla.
 */
@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notificaciones-container" aria-live="polite">
      @for (notif of notificacionService.notificaciones(); track notif.id) {
        <div
          class="notificacion notificacion--{{ notif.tipo }}"
          role="alert">
          <span class="notificacion__icono">{{ iconos[notif.tipo] }}</span>
          <span class="notificacion__mensaje">{{ notif.mensaje }}</span>
          <button
            class="notificacion__cerrar"
            (click)="notificacionService.eliminar(notif.id)"
            aria-label="Cerrar notificación">✕</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .notificaciones-container {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 380px;
      width: calc(100vw - 2rem);
    }

    .notificacion {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.875rem 1rem;
      border-radius: 0.5rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.25s ease;
      font-size: 0.9rem;

      &__icono { font-size: 1.2rem; flex-shrink: 0; }
      &__mensaje { flex: 1; line-height: 1.4; }
      &__cerrar {
        background: none;
        border: none;
        cursor: pointer;
        opacity: 0.6;
        font-size: 1rem;
        padding: 0;
        flex-shrink: 0;
        &:hover { opacity: 1; }
      }

      &--exito { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
      &--error { background: #fee2e2; color: #991b1b; border-left: 4px solid #ef4444; }
      &--info { background: #dbeafe; color: #1e40af; border-left: 4px solid #3b82f6; }
      &--advertencia { background: #fef3c7; color: #92400e; border-left: 4px solid #f59e0b; }
    }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class NotificacionesComponent {
  protected readonly notificacionService = inject(NotificacionService);
  protected readonly iconos: Record<string, string> = {
    exito: '✅',
    error: '❌',
    info: 'ℹ️',
    advertencia: '⚠️'
  };
}
