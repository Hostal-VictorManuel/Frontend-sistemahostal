import type { ProductoResumen, ProductoDetalle, EstadoProducto } from '@/catalogo/domain/model/producto.model';
import type { ProductoResumenResource, ProductoDetalleResource } from './producto-api';

export class ProductoAssembler {
    static toResumen(resource: ProductoResumenResource): ProductoResumen {
        return {
            id: resource.id,
            codigoBarras: resource.codigoBarras,
            nombre: resource.nombre,
            categoria: resource.categoria,
            precio: resource.precio,
            stockActual: resource.stockActual,
            stockMinimo: resource.stockMinimo,
            estado: resource.estado as EstadoProducto,
        };
    }

    static toResumenes(resources: ProductoResumenResource[]): ProductoResumen[] {
        return resources.map(ProductoAssembler.toResumen);
    }

    static toDetalle(resource: ProductoDetalleResource): ProductoDetalle {
        return {
            ...ProductoAssembler.toResumen(resource),
            categoriaId: resource.categoriaId,
            imagenUrl: resource.imagenUrl,
            fechaCreacion: resource.fechaCreacion,
        };
    }
}