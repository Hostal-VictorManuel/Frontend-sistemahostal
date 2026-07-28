import type { IngresoPorTurno } from '@/reportes/domain/model/ingreso-por-turno.model';
import type { IngresoPorTurnoResource } from './reportes-api';

export class IngresoPorTurnoAssembler {
    static toEntity(resource: IngresoPorTurnoResource): IngresoPorTurno {
        return {
            turnoId: resource.turnoId,
            nombreUsuario: resource.nombreUsuario,
            fechaHoraInicio: resource.fechaHoraInicio,
            fechaHoraFin: resource.fechaHoraFin,
            total: resource.total,
        };
    }

    static toEntities(resources: IngresoPorTurnoResource[]): IngresoPorTurno[] {
        return resources.map(IngresoPorTurnoAssembler.toEntity);
    }
}