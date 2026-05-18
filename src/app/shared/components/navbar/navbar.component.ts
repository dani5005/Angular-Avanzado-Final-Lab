import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Componente de barra de navegación principal de la aplicación.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar__brand">
        <a routerLink="/" class="navbar__logo">
          <span class="navbar__logo-icon">🏢</span>
          <span class="navbar__logo-text">GestiónApp</span>
        </a>
      </div>
      <ul class="navbar__links">
        <li>
          <a routerLink="/usuarios" routerLinkActive="navbar__link--activo" class="navbar__link">
            👥 Usuarios
          </a>
        </li>
        <li>
          <a routerLink="/tareas" routerLinkActive="navbar__link--activo" class="navbar__link">
            📋 Tareas
          </a>
        </li>
        <li>
          <a routerLink="/tareas/nuevo" class="btn btn--primario navbar__cta">
            ➕ Nueva Tarea
          </a>
        </li>
      </ul>
      <button class="navbar__mobile-toggle" aria-label="Abrir menú" (click)="toggleMenu()">
        {{ menuAbierto ? '✕' : '☰' }}
      </button>
    </nav>
    @if (menuAbierto) {
      <div class="navbar__mobile-menu">
        <a routerLink="/usuarios" class="navbar__mobile-link" (click)="menuAbierto = false">👥 Usuarios</a>
        <a routerLink="/tareas" class="navbar__mobile-link" (click)="menuAbierto = false">📋 Tareas</a>
        <a routerLink="/tareas/nuevo" class="navbar__mobile-link" (click)="menuAbierto = false">➕ Nueva Tarea</a>
      </div>
    }
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
      height: 64px;
      background: var(--color-bg-card);
      border-bottom: 1px solid var(--color-border);
      box-shadow: var(--shadow-sm);
      position: sticky;
      top: 0;
      z-index: 100;

      &__brand { display: flex; align-items: center; }

      &__logo {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        text-decoration: none;
        color: var(--color-text);
        font-weight: 700;
        font-size: 1.1rem;
      }

      &__logo-icon { font-size: 1.5rem; }

      &__links {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        list-style: none;
        margin: 0;
        padding: 0;

        @media (max-width: 767px) { display: none; }
      }

      &__link {
        padding: 0.5rem 0.875rem;
        border-radius: 0.375rem;
        text-decoration: none;
        color: var(--color-text-muted);
        font-size: 0.9rem;
        transition: all 0.2s;
        white-space: nowrap;

        &:hover { background: var(--color-bg-secondary); color: var(--color-text); }
        &--activo { background: var(--color-primary-light); color: var(--color-primary); font-weight: 600; }
      }

      &__cta { font-size: 0.875rem; }

      &__mobile-toggle {
        display: none;
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        color: var(--color-text);
        padding: 0.5rem;

        @media (max-width: 767px) { display: flex; }
      }

      &__mobile-menu {
        display: flex;
        flex-direction: column;
        background: var(--color-bg-card);
        border-bottom: 1px solid var(--color-border);
        padding: 0.5rem 1rem;

        @media (min-width: 768px) { display: none; }
      }

      &__mobile-link {
        padding: 0.875rem 0.5rem;
        text-decoration: none;
        color: var(--color-text);
        border-bottom: 1px solid var(--color-border);
        font-size: 1rem;

        &:last-child { border-bottom: none; }
      }
    }
  `]
})
export class NavbarComponent {
  protected menuAbierto = false;

  /**
   * Alterna la visibilidad del menú móvil.
   */
  toggleMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }
}
