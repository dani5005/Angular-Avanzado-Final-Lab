import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../services/usuario.service';
import { RolUsuario } from '../../../models/usuario.model';

/**
 * Componente de lista de usuarios con filtrado y estadísticas básicas.
 */
@Component({
  selector: 'app-lista-usuarios',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './lista-usuarios.component.html',
  styleUrl: './lista-usuarios.component.scss'
})
export class ListaUsuariosComponent {

  private readonly usuarioService = inject(UsuarioService);

  protected readonly usuarios = this.usuarioService.usuarios;
  protected readonly usuariosActivos = this.usuarioService.usuariosActivos;

  protected readonly filtroRol = signal<RolUsuario | 'todos'>('todos');

  protected readonly usuariosFiltrados = computed(() => {
    const rol = this.filtroRol();
    if (rol === 'todos') return this.usuarios();
    return this.usuarios().filter(u => u.rol === rol);
  });

  protected readonly roles = Object.values(RolUsuario);
  protected readonly RolUsuario = RolUsuario;

  /**
   * Cambia el filtro de rol activo.
   * @param rol - Rol a filtrar o 'todos' para mostrar todos.
   */
  cambiarFiltro(rol: RolUsuario | 'todos'): void {
    this.filtroRol.set(rol);
  }
}
