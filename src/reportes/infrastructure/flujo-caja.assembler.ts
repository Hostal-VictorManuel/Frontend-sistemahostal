import type { FlujoCaja } from '@/reportes/domain/model/flujo-caja.model';
import type { FlujoCajaResource } from './reportes-api';

export class FlujoCajaAssembler {
    static toEntity(resource: FlujoCajaResource): FlujoCaja {
        return {
            anio: resource.anio,
            mes: resource.mes,
            totalIngresos: resource.totalIngresos,
            ingresosPorDia: (resource.ingresosPorDia ?? []).map((i) => ({ fecha: i.fecha, total: i.total })),
        };
    }
}