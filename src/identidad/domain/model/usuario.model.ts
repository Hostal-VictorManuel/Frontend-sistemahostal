export type Rol = 'Administrador' | 'Recepcionista';
export type EstadoUsuario = 'Activo' | 'Inactivo';

export interface Usuario {
    nombreCompleto: string;
    nombreUsuario: string;
    rol: Rol;
}

export interface UsuarioAdmin {
    id: number;
    nombreCompleto: string;
    nombreUsuario: string;
    rol: Rol;
    estado: EstadoUsuario;
}