import type { ProductoMasVendido } from '@/reportes/domain/model/dashboard.model';
import type { ProductoMasVendidoResource } from './reportes-api';

export class ProductoMasVendidoAssembler {
    static toEntity(resource: ProductoMasVendidoResource): ProductoMasVendido {
        return {
            productoId: resource.productoId,
            nombreProducto: resource.nombreProducto,
            cantidadVendida: resource.cantidadVendida,
            totalVendido: resource.totalVendido,
        };
    }

    static toEntities(resources: ProductoMasVendidoResource[]): ProductoMasVendido[] {
        return resources.map(ProductoMasVendidoAssembler.toEntity);
    }
}