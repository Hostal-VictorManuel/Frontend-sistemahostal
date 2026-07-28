import type { Trabajador, EstadoTrabajador } from '@/trabajadores/domain/model/trabajador.model';
import type { TrabajadorResource } from './trabajador-api';

export class TrabajadorAssembler {
    static toEntity(resource: TrabajadorResource): Trabajador {
        return {
            id: resource.id,
            nombre: resource.nombre,
            estado: resource.estado as EstadoTrabajador,
            fechaCreacion: resource.fechaCreacion,
            fechaModificacion: resource.fechaModificacion,
        };
    }

    static toEntities(resources: TrabajadorResource[]): Trabajador[] {
        return resources.map(TrabajadorAssembler.toEntity);
    }
}