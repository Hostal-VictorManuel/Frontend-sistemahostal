import type { MetodoDePago, EstadoMetodoDePago } from '@/pagos/domain/model/metodo-de-pago.model';
import type { MetodoDePagoResource } from './metodo-de-pago-api';

export class MetodoDePagoAssembler {
    static toEntity(resource: MetodoDePagoResource): MetodoDePago {
        return {
            id: resource.id,
            nombre: resource.nombre,
            estado: resource.estado as EstadoMetodoDePago,
        };
    }

    static toEntities(resources: MetodoDePagoResource[]): MetodoDePago[] {
        return resources.map(MetodoDePagoAssembler.toEntity);
    }
}