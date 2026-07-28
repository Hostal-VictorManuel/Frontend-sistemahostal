import { BaseApi } from '@/shared/infrastructure/base-api';

export interface TrabajadorResource {
    id: number;
    nombre: string;
    estado: string;
    fechaCreacion: string;
    fechaModificacion: string | null;
}

export interface CrearTrabajadorRequest {
    nombre: string;
}

export interface ActualizarTrabajadorRequest {
    nombre: string;
}

export interface FiltrosTrabajador {
    texto?: string;
}

export class TrabajadorApi extends BaseApi {
    listar(filtros: FiltrosTrabajador = {}) {
        return this.http.get<TrabajadorResource[]>('/trabajadores', { params: filtros });
    }

    crear(payload: CrearTrabajadorRequest) {
        return this.http.post<TrabajadorResource>('/trabajadores', payload);
    }

    actualizar(id: number, payload: ActualizarTrabajadorRequest) {
        return this.http.put<TrabajadorResource>(`/trabajadores/${id}`, payload);
    }

    activar(id: number) {
        return this.http.patch(`/trabajadores/${id}/activar`);
    }

    desactivar(id: number) {
        return this.http.patch(`/trabajadores/${id}/desactivar`);
    }
}