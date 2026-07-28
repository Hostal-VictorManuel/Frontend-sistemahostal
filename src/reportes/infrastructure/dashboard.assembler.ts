import { ProductoAssembler } from '@/catalogo/infrastructure/producto.assembler';
import { ProductoMasVendidoAssembler } from './producto-mas-vendido.assembler';
import type { DashboardRecepcionista, DashboardAdministrador } from '@/reportes/domain/model/dashboard.model';
import type { DashboardRecepcionistaResource, DashboardAdministradorResource } from './reportes-api';

export class DashboardAssembler {
    static toRecepcionista(resource: DashboardRecepcionistaResource): DashboardRecepcionista {
        return {
            cantidadVentasHoy: resource.cantidadVentasHoy,
            totalVentasHoy: resource.totalVentasHoy,
            productosVendidosHoy: resource.productosVendidosHoy,
            productosStockCritico: ProductoAssembler.toResumenes(resource.productosStockCritico ?? []),
        };
    }

    static toAdministrador(resource: DashboardAdministradorResource): DashboardAdministrador {
        return {
            cantidadVentasHoy: resource.cantidadVentasHoy,
            totalVentasHoy: resource.totalVentasHoy,
            cantidadVentasMes: resource.cantidadVentasMes,
            totalVentasMes: resource.totalVentasMes,
            topProductosMasVendidos: ProductoMasVendidoAssembler.toEntities(resource.topProductosMasVendidos ?? []),
            productosStockCritico: ProductoAssembler.toResumenes(resource.productosStockCritico ?? []),
            usuariosActivos: resource.usuariosActivos,
        };
    }
}