import { BaseApi } from '@/shared/infrastructure/base-api';
import type { ProductoResumenResource } from '@/catalogo/infrastructure/producto-api';
import type { RegistroBitacoraResource } from '@/auditoria/infrastructure/registro-bitacora-api';

export interface ProductoMasVendidoResource {
    productoId: number;
    nombreProducto: string;
    cantidadVendida: number;
    totalVendido: number;
}

export interface DashboardRecepcionistaResource {
    cantidadVentasHoy: number;
    totalVentasHoy: number;
    productosVendidosHoy: number;
    productosStockCritico: ProductoResumenResource[];
}

export interface DashboardAdministradorResource {
    cantidadVentasHoy: number;
    totalVentasHoy: number;
    cantidadVentasMes: number;
    totalVentasMes: number;
    topProductosMasVendidos: ProductoMasVendidoResource[];
    productosStockCritico: ProductoResumenResource[];
    usuariosActivos: number;
}

export interface VentaPorDiaResource {
    fecha: string;
    cantidadVentas: number;
    total: number;
}

export interface FiltrosVentasPorPeriodo {
    desde: string;
    hasta: string;
}

export interface IngresoPorDiaResource {
    fecha: string;
    total: number;
}

export interface FlujoCajaResource {
    anio: number;
    mes: number;
    totalIngresos: number;
    ingresosPorDia: IngresoPorDiaResource[];
}

export interface FiltrosFlujoCaja {
    anio: number;
    mes: number;
}

export interface VentaPorMetodoPagoResource {
    metodoDePagoId: number;
    nombreMetodoDePago: string;
    total: number;
}

export interface FiltrosVentasPorMetodoPago {
    desde?: string;
    hasta?: string;
}

export interface FiltrosProductosRanking {
    desde?: string;
    hasta?: string;
    top?: number;
}

export interface IngresoPorTurnoResource {
    turnoId: number;
    nombreUsuario: string;
    fechaHoraInicio: string;
    fechaHoraFin: string | null;
    total: number;
}

export interface VentaPorRecepcionistaResource {
    usuarioId: number;
    nombreUsuario: string;
    cantidadVentas: number;
    total: number;
}

export interface FiltrosDesempeno {
    desde?: string;
    hasta?: string;
}

export interface VentaPagoMixtoResource {
    ventaId: number;
    numeroVenta: string;
    cantidadMetodosPago: number;
    total: number;
}

export interface FiltrosVentasPagoMixto {
    desde?: string;
    hasta?: string;
}

export class ReportesApi extends BaseApi {
    dashboardRecepcionista() {
        return this.http.get<DashboardRecepcionistaResource>('/reportes/dashboard/recepcionista');
    }

    dashboardAdministrador() {
        return this.http.get<DashboardAdministradorResource>('/reportes/dashboard/administrador');
    }

    ventasPorPeriodo(filtros: FiltrosVentasPorPeriodo) {
        return this.http.get<VentaPorDiaResource[]>('/reportes/ventas-por-periodo', { params: filtros });
    }

    flujoCaja(filtros: FiltrosFlujoCaja) {
        return this.http.get<FlujoCajaResource>('/reportes/flujo-caja', { params: filtros });
    }

    ventasPorMetodoPago(filtros: FiltrosVentasPorMetodoPago = {}) {
        return this.http.get<VentaPorMetodoPagoResource[]>('/reportes/ventas-por-metodo-pago', { params: filtros });
    }

    productosMasVendidos(filtros: FiltrosProductosRanking = {}) {
        return this.http.get<ProductoMasVendidoResource[]>('/reportes/productos-mas-vendidos', { params: filtros });
    }

    productosMenorRotacion(filtros: FiltrosProductosRanking = {}) {
        return this.http.get<ProductoMasVendidoResource[]>('/reportes/productos-menor-rotacion', { params: filtros });
    }

    ingresosPorTurno(filtros: FiltrosDesempeno = {}) {
        return this.http.get<IngresoPorTurnoResource[]>('/reportes/ingresos-por-turno', { params: filtros });
    }

    ventasPorRecepcionista(filtros: FiltrosDesempeno = {}) {
        return this.http.get<VentaPorRecepcionistaResource[]>('/reportes/ventas-por-recepcionista', { params: filtros });
    }

    ventasPagoMixto(filtros: FiltrosVentasPagoMixto = {}) {
        return this.http.get<VentaPagoMixtoResource[]>('/reportes/ventas-pago-mixto', { params: filtros });
    }

    ultimosMovimientos(cantidad = 10) {
        return this.http.get<RegistroBitacoraResource[]>('/reportes/ultimos-movimientos', { params: { cantidad } });
    }
}