import type { MovimientoInventario, TipoMovimiento } from '@/inventario/domain/model/movimiento-inventario.model';
import type { MovimientoInventarioResource } from './movimiento-inventario-api';

export class MovimientoInventarioAssembler {
    static toEntity(resource: MovimientoInventarioResource): MovimientoInventario {
        return {
            id: resource.id,
            productoId: resource.productoId,
            nombreProducto: resource.nombreProducto,
            tipo: resource.tipo as TipoMovimiento,
            cantidad: resource.cantidad,
            motivo: resource.motivo,
            ventaId: resource.ventaId,
            usuarioId: resource.usuarioId,
            nombreUsuario: resource.nombreUsuario,
            fechaHora: resource.fechaHora,
        };
    }

    static toEntities(resources: MovimientoInventarioResource[]): MovimientoInventario[] {
        return resources.map(MovimientoInventarioAssembler.toEntity);
    }
}