import { BaseApi } from '@/shared/infrastructure/base-api';
import type { Rol } from '@/identidad/domain/model/usuario.model';

export interface LoginResponse {
    token: string;
    nombreCompleto: string;
    rol: Rol;
}

export interface UsuarioResource {
    id: number;
    nombreCompleto: string;
    nombreUsuario: string;
    rol: string;
    estado: string;
}

export interface CrearUsuarioRequest {
    nombreCompleto: string;
    nombreUsuario: string;
    password: string;
    rol: Rol;
}

export interface ActualizarUsuarioRequest {
    nombreCompleto: string;
    nombreUsuario: string;
    rol: Rol;
}

export interface FiltrosUsuario {
    texto?: string;
    rol?: Rol;
    estado?: 'Activo' | 'Inactivo';
}

export class IdentidadApi extends BaseApi {
    login(nombreUsuario: string, password: string) {
        return this.http.post<LoginResponse>('/auth/login', { nombreUsuario, password });
    }

    logout() {
        return this.http.post('/auth/logout');
    }

    listarUsuarios(filtros: FiltrosUsuario = {}) {
        return this.http.get<UsuarioResource[]>('/usuarios', { params: filtros });
    }

    obtenerUsuario(id: number) {
        return this.http.get<UsuarioResource>(`/usuarios/${id}`);
    }

    crearUsuario(payload: CrearUsuarioRequest) {
        return this.http.post<UsuarioResource>('/usuarios', payload);
    }

    actualizarUsuario(id: number, payload: ActualizarUsuarioRequest) {
        return this.http.put<UsuarioResource>(`/usuarios/${id}`, payload);
    }

    activarUsuario(id: number) {
        return this.http.patch(`/usuarios/${id}/activar`);
    }

    desactivarUsuario(id: number) {
        return this.http.patch(`/usuarios/${id}/desactivar`);
    }

    restablecerPassword(id: number, nuevaPassword: string) {
        return this.http.patch(`/usuarios/${id}/restablecer-password`, { nuevaPassword });
    }
}