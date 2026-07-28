import type { VentaPorMetodoPago } from '@/reportes/domain/model/venta-por-metodo-pago.model';
import type { VentaPorMetodoPagoResource } from './reportes-api';

export class VentaPorMetodoPagoAssembler {
    static toEntity(resource: VentaPorMetodoPagoResource): VentaPorMetodoPago {
        return {
            metodoDePagoId: resource.metodoDePagoId,
            nombreMetodoDePago: resource.nombreMetodoDePago,
            total: resource.total,
        };
    }

    static toEntities(resources: VentaPorMetodoPagoResource[]): VentaPorMetodoPago[] {
        return resources.map(VentaPorMetodoPagoAssembler.toEntity);
    }
}