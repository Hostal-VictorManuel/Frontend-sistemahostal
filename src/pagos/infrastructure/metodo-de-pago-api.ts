import { BaseApi } from '@/shared/infrastructure/base-api';

export interface MetodoDePagoResource {
    id: number;
    nombre: string;
    estado: string;
}

export interface CrearMetodoDePagoRequest {
    nombre: string;
}

export interface ActualizarMetodoDePagoRequest {
    nombre: string;
}

export interface FiltrosMetodoDePago {
    texto?: string;
}

export class MetodoDePagoApi extends BaseApi {
    listar(filtros: FiltrosMetodoDePago = {}) {
        return this.http.get<MetodoDePagoResource[]>('/metodos-de-pago', { params: filtros });
    }

    crear(payload: CrearMetodoDePagoRequest) {
        return this.http.post<MetodoDePagoResource>('/metodos-de-pago', payload);
    }

    actualizar(id: number, payload: ActualizarMetodoDePagoRequest) {
        return this.http.put<MetodoDePagoResource>(`/metodos-de-pago/${id}`, payload);
    }

    activar(id: number) {
        return this.http.patch(`/metodos-de-pago/${id}/activar`);
    }

    desactivar(id: number) {
        return this.http.patch(`/metodos-de-pago/${id}/desactivar`);
    }
}