import { BaseApi } from '@/shared/infrastructure/base-api';

export interface MovimientoInventarioResource {
    id: number;
    productoId: number;
    nombreProducto: string;
    tipo: string;
    cantidad: number;
    motivo: string | null;
    ventaId: number | null;
    usuarioId: number;
    nombreUsuario: string;
    fechaHora: string;
}

export interface FiltrosMovimiento {
    productoId?: number;
    fecha?: string;
}

export class MovimientoInventarioApi extends BaseApi {
    listar(filtros: FiltrosMovimiento = {}) {
        return this.http.get<MovimientoInventarioResource[]>('/movimientos-inventario', { params: filtros });
    }
}