import type { VentaPagoMixto } from '@/reportes/domain/model/venta-pago-mixto.model';
import type { VentaPagoMixtoResource } from './reportes-api';

export class VentaPagoMixtoAssembler {
    static toEntity(resource: VentaPagoMixtoResource): VentaPagoMixto {
        return {
            ventaId: resource.ventaId,
            numeroVenta: resource.numeroVenta,
            cantidadMetodosPago: resource.cantidadMetodosPago,
            total: resource.total,
        };
    }

    static toEntities(resources: VentaPagoMixtoResource[]): VentaPagoMixto[] {
        return resources.map(VentaPagoMixtoAssembler.toEntity);
    }
}