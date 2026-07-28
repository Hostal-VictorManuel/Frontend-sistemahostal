import type { Turno, TurnoDetalle, Incidencia, EstadoTurno } from '@/turnos/domain/model/turno.model';
import type { TurnoResource, TurnoDetalleResource, IncidenciaResource } from './turno-api';

export class TurnoAssembler {
    static toEntity(resource: TurnoResource): Turno {
        return {
            id: resource.id,
            nombreUsuario: resource.nombreUsuario,
            fechaHoraInicio: resource.fechaHoraInicio,
            fechaHoraFin: resource.fechaHoraFin,
            estado: resource.estado as EstadoTurno,
        };
    }

    static toEntities(resources: TurnoResource[]): Turno[] {
        return resources.map(TurnoAssembler.toEntity);
    }

    static toIncidencia(resource: IncidenciaResource): Incidencia {
        return { id: resource.id, descripcion: resource.descripcion, fechaHora: resource.fechaHora };
    }

    static toDetalle(resource: TurnoDetalleResource): TurnoDetalle {
        return {
            ...TurnoAssembler.toEntity(resource),
            incidencias: (resource.incidencias ?? []).map(TurnoAssembler.toIncidencia),
        };
    }
}