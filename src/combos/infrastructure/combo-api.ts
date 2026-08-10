import { BaseApi } from '@/shared/infrastructure/base-api';

export interface ComboItemResource {
    productoId: number;
    nombreProducto: string;
    cantidadRequerida: number;
}

export interface ComboResource {
    id: number;
    nombre: string;
    tipo: string;
    categoria: string;
    precioCombo: number;
    estado: string;
    fechaFinVigencia: string | null;
    items: ComboItemResource[];
}

export interface CrearComboItemRequest {
    productoId: number;
    cantidadRequerida: number;
}

export interface CrearComboRequest {
    nombre: string;
    tipo: string;
    precioCombo: number;
    items: CrearComboItemRequest[];
}

export interface FiltrosCombo {
    texto?: string;
}

export interface ItemCarritoRequest {
    productoId: number;
    cantidad: number;
}

export interface ComboAplicableResource {
    comboId: number;
    nombreCombo: string;
    vecesAplicado: number;
    montoDescuento: number;
}

export class ComboApi extends BaseApi {
    listarActivos() {
        return this.http.get<ComboResource[]>('/combos/activos');
    }

    listar(filtros: FiltrosCombo = {}) {
        return this.http.get<ComboResource[]>('/combos', { params: filtros });
    }

    crear(payload: CrearComboRequest) {
        return this.http.post<ComboResource>('/combos', payload);
    }

    sugerirSemana(payload: CrearComboRequest) {
        return this.http.post<ComboResource>('/combos/sugerir-semana', payload);
    }

    desactivar(id: number) {
        return this.http.patch(`/combos/${id}/desactivar`);
    }

    cotizar(carrito: ItemCarritoRequest[]) {
        return this.http.post<ComboAplicableResource[]>('/combos/cotizar', { carrito });
    }
}