import { BaseApi } from '@/shared/infrastructure/base-api';

export interface ProductoResumenResource {
    id: number;
    codigoBarras: string;
    nombre: string;
    categoria: string;
    precio: number;
    stockActual: number;
    stockMinimo: number;
    estado: string;
}

export interface ProductoDetalleResource extends ProductoResumenResource {
    categoriaId: number;
    imagenUrl: string | null;
    fechaCreacion: string;
}

export interface CrearProductoRequest {
    codigoBarras: string;
    nombre: string;
    categoriaId: number;
    precio: number;
    stockInicial: number;
    stockMinimo: number;
    imagenUrl: string | null;
}

export interface ActualizarProductoRequest {
    nombre: string;
    categoriaId: number;
    precio: number;
    stockMinimo: number;
    imagenUrl: string | null;
}

export interface FiltrosProducto {
    texto?: string;
    categoriaId?: number;
    estado?: 'Activo' | 'Inactivo';
}

export class ProductoApi extends BaseApi {
    listar(filtros: FiltrosProducto = {}) {
        return this.http.get<ProductoResumenResource[]>('/productos', { params: filtros });
    }

    obtener(id: number) {
        return this.http.get<ProductoDetalleResource>(`/productos/${id}`);
    }

    crear(payload: CrearProductoRequest) {
        return this.http.post<ProductoDetalleResource>('/productos', payload);
    }

    actualizar(id: number, payload: ActualizarProductoRequest) {
        return this.http.put<ProductoDetalleResource>(`/productos/${id}`, payload);
    }

    activar(id: number) {
        return this.http.patch(`/productos/${id}/activar`);
    }

    desactivar(id: number) {
        return this.http.patch(`/productos/${id}/desactivar`);
    }

    ingresoStock(id: number, cantidad: number) {
        return this.http.patch(`/productos/${id}/ingreso-stock`, { cantidad });
    }

    ajustarStock(id: number, nuevoStock: number, motivo: string) {
        return this.http.patch(`/productos/${id}/ajustar-stock`, { nuevoStock, motivo });
    }

    stockCritico() {
        return this.http.get<ProductoResumenResource[]>('/productos/stock-critico');
    }
}