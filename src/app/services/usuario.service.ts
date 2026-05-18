import { Injectable, signal, computed } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Usuario, NuevoUsuario, RolUsuario } from '../models/usuario.model';
import { AppError } from '../models/tarea.model';
import { LoggerService } from './logger.service';

/**
 * Servicio de gestión de usuarios. Provee operaciones CRUD sobre la lista
 * de usuarios usando Signals para el estado reactivo.
 */
@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private readonly logger: LoggerService;
  private nextId = 6;

  private usuariosMemoria: Usuario[] = [
    {
      id: 1,
      nombre: 'Ana',
      apellido: 'García',
      email: 'ana.garcia@empresa.com',
      rol: RolUsuario.ADMIN,
      activo: true,
      fechaCreacion: new Date('2023-01-15'),
      avatar: '👩'
    },
    {
      id: 2,
      nombre: 'Carlos',
      apellido: 'López',
      email: 'carlos.lopez@empresa.com',
      rol: RolUsuario.USUARIO,
      activo: true,
      fechaCreacion: new Date('2023-03-10'),
      avatar: '👨'
    },
    {
      id: 3,
      nombre: 'María',
      apellido: 'Martínez',
      email: 'maria.martinez@empresa.com',
      rol: RolUsuario.MODERADOR,
      activo: true,
      fechaCreacion: new Date('2023-05-20'),
      avatar: '👩‍💼'
    },
    {
      id: 4,
      nombre: 'Ricardo',
      apellido: 'Martínez',
      email: 'ricardo.martinez@empresa.com',
      rol: RolUsuario.USUARIO,
      activo: false,
      fechaCreacion: new Date('2023-07-08'),
      avatar: '👨‍💻'
    },
    {
      id: 5,
      nombre: 'Laura',
      apellido: 'Fernández',
      email: 'laura.fernandez@empresa.com',
      rol: RolUsuario.USUARIO,
      activo: true,
      fechaCreacion: new Date('2023-09-01'),
      avatar: '👩‍🔬'
    }
  ];

  /** Signal con la lista completa de usuarios. */
  public readonly usuarios = signal<Usuario[]>([...this.usuariosMemoria]);

  /** Computed: solo usuarios activos. */
  public readonly usuariosActivos = computed(() =>
    this.usuarios().filter(u => u.activo)
  );

  constructor(logger: LoggerService) {
    this.logger = logger;
    this.logger.log('UsuarioService inicializado', { total: this.usuariosMemoria.length });
  }

  /**
   * Obtiene la lista completa de usuarios.
   * @returns Observable con el array de usuarios.
   */
  obtenerUsuarios(): Observable<Usuario[]> {
    this.logger.log('Obteniendo todos los usuarios');
    return of([...this.usuarios()]).pipe(delay(100));
  }

  /**
   * Obtiene un usuario por su ID.
   * @param id - Identificador numérico del usuario.
   * @returns Observable con el usuario encontrado o error si no existe.
   */
  obtenerUsuario(id: number): Observable<Usuario> {
    const usuario = this.usuarios().find(u => u.id === id);
    if (!usuario) {
      const err: AppError = {
        codigo: 'USUARIO_NO_ENCONTRADO',
        mensaje: `No se encontró el usuario con ID ${id}`
      };
      this.logger.error(err.mensaje, { id });
      return throwError(() => err);
    }
    this.logger.log('Usuario obtenido', { id });
    return of({ ...usuario }).pipe(delay(50));
  }

  /**
   * Agrega un nuevo usuario al sistema.
   * @param nuevoUsuario - Datos del usuario a crear.
   * @returns Observable con el usuario creado.
   */
  agregarUsuario(nuevoUsuario: NuevoUsuario): Observable<Usuario> {
    const usuario: Usuario = {
      ...nuevoUsuario,
      id: this.nextId++,
      fechaCreacion: new Date()
    };
    this.usuariosMemoria = [...this.usuariosMemoria, usuario];
    this.usuarios.set([...this.usuariosMemoria]);
    this.logger.log('Usuario creado', { id: usuario.id });
    return of({ ...usuario }).pipe(delay(100));
  }

  /**
   * Actualiza los datos de un usuario existente.
   * @param id - ID del usuario a actualizar.
   * @param cambios - Datos parciales a actualizar.
   * @returns Observable con el usuario actualizado.
   */
  actualizarUsuario(id: number, cambios: Partial<Usuario>): Observable<Usuario> {
    const index = this.usuariosMemoria.findIndex(u => u.id === id);
    if (index === -1) {
      const err: AppError = {
        codigo: 'USUARIO_NO_ENCONTRADO',
        mensaje: `No se encontró el usuario con ID ${id}`
      };
      return throwError(() => err);
    }
    const actualizado = { ...this.usuariosMemoria[index], ...cambios, id };
    this.usuariosMemoria = this.usuariosMemoria.map((u, i) => i === index ? actualizado : u);
    this.usuarios.set([...this.usuariosMemoria]);
    this.logger.log('Usuario actualizado', { id });
    return of({ ...actualizado }).pipe(delay(100));
  }

  /**
   * Elimina un usuario por su ID.
   * @param id - Identificador del usuario a eliminar.
   * @returns Observable vacío.
   */
  eliminarUsuario(id: number): Observable<void> {
    const existe = this.usuariosMemoria.some(u => u.id === id);
    if (!existe) {
      const err: AppError = {
        codigo: 'USUARIO_NO_ENCONTRADO',
        mensaje: `No se encontró el usuario con ID ${id}`
      };
      return throwError(() => err);
    }
    this.usuariosMemoria = this.usuariosMemoria.filter(u => u.id !== id);
    this.usuarios.set([...this.usuariosMemoria]);
    this.logger.log('Usuario eliminado', { id });
    return of(undefined).pipe(delay(100));
  }
}
