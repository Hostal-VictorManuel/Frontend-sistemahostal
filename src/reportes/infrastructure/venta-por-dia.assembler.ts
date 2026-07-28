import type { VentaPorDia } from '@/reportes/domain/model/venta-por-dia.model';
import type { VentaPorDiaResource } from './reportes-api';

export class VentaPorDiaAssembler {
    static toEntity(resource: VentaPorDiaResource): VentaPorDia {
        return {
            fecha: resource.fecha,
            cantidadVentas: resource.cantidadVentas,
            total: resource.total,
        };
    }

    static toEntities(resources: VentaPorDiaResource[]): VentaPorDia[] {
        return resources.map(VentaPorDiaAssembler.toEntity);
    }
}