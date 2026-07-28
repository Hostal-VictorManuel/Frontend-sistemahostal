import { BaseApi } from '@/shared/infrastructure/base-api';

export interface RegistroBitacoraResource {
    id: number;
    usuarioId: number;
    nombreUsuario: string;
    modulo: string;
    tipoOperacion: string;
    detalle: string;
    fechaHora: string;
}

export interface FiltrosBitacora {
    usuarioId?: number;
    fecha?: string;
    tipoOperacion?: string;
    modulo?: string;
}

export class RegistroBitacoraApi extends BaseApi {
    listar(filtros: FiltrosBitacora = {}) {
        return this.http.get<RegistroBitacoraResource[]>('/registros-bitacora', { params: filtros });
    }
}