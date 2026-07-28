import type { VentaPorRecepcionista } from '@/reportes/domain/model/venta-por-recepcionista.model';
import type { VentaPorRecepcionistaResource } from './reportes-api';

export class VentaPorRecepcionistaAssembler {
    static toEntity(resource: VentaPorRecepcionistaResource): VentaPorRecepcionista {
        return {
            usuarioId: resource.usuarioId,
            nombreUsuario: resource.nombreUsuario,
            cantidadVentas: resource.cantidadVentas,
            total: resource.total,
        };
    }

    static toEntities(resources: VentaPorRecepcionistaResource[]): VentaPorRecepcionista[] {
        return resources.map(VentaPorRecepcionistaAssembler.toEntity);
    }
}