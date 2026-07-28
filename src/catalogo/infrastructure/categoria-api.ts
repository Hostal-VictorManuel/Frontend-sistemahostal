import { BaseApi } from '@/shared/infrastructure/base-api';

export interface CategoriaResource {
    id: number;
    nombre: string;
    estado: string;
    cantidadProductos: number;
    fechaCreacion: string;
}

export interface CrearCategoriaRequest {
    nombre: string;
}

export interface ActualizarCategoriaRequest {
    nombre: string;
}

export interface FiltrosCategoria {
    texto?: string;
}

export class CategoriaApi extends BaseApi {
    listar(filtros: FiltrosCategoria = {}) {
        return this.http.get<CategoriaResource[]>('/categorias', { params: filtros });
    }

    crear(payload: CrearCategoriaRequest) {
        return this.http.post<CategoriaResource>('/categorias', payload);
    }

    actualizar(id: number, payload: ActualizarCategoriaRequest) {
        return this.http.put<CategoriaResource>(`/categorias/${id}`, payload);
    }

    activar(id: number) {
        return this.http.patch(`/categorias/${id}/activar`);
    }

    desactivar(id: number) {
        return this.http.patch(`/categorias/${id}/desactivar`);
    }
}