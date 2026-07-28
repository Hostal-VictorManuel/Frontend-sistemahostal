import type { RegistroBitacora } from '@/auditoria/domain/model/registro-bitacora.model';
import type { RegistroBitacoraResource } from './registro-bitacora-api';

export class RegistroBitacoraAssembler {
    static toEntity(resource: RegistroBitacoraResource): RegistroBitacora {
        return {
            id: resource.id,
            usuarioId: resource.usuarioId,
            nombreUsuario: resource.nombreUsuario,
            modulo: resource.modulo,
            tipoOperacion: resource.tipoOperacion,
            detalle: resource.detalle,
            fechaHora: resource.fechaHora,
        };
    }

    static toEntities(resources: RegistroBitacoraResource[]): RegistroBitacora[] {
        return resources.map(RegistroBitacoraAssembler.toEntity);
    }
}