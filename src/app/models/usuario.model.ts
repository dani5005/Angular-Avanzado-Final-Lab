/**
 * Enumeración de roles de usuario en el sistema.
 */
export enum RolUsuario {
  ADMIN = 'admin',
  USUARIO = 'usuario',
  MODERADOR = 'moderador'
}

/**
 * Interfaz principal que representa un usuario del sistema.
 */
export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  fechaCreacion: Date;
  avatar?: string;
}

/**
 * Interfaz para crear un nuevo usuario (sin id ni fechaCreacion).
 */
export interface NuevoUsuario {
  nombre: string;
  apellido: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  avatar?: string;
}
