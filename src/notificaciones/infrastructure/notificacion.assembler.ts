import type { Notificacion, EstadoNotificacion } from '@/notificaciones/domain/model/notificacion.model';
import type { Rol } from '@/identidad/domain/model/usuario.model';
import type { NotificacionResource } from './notificacion-api';

export class NotificacionAssembler {
    static toEntity(resource: NotificacionResource): Notificacion {
        return {
            id: resource.id,
            canal: resource.canal,
            contenido: resource.contenido,
            estado: resource.estado as EstadoNotificacion,
            rolDestino: resource.rolDestino as Rol | null,
            fechaRecepcion: resource.fechaRecepcion,
        };
    }

    static toEntities(resources: NotificacionResource[]): Notificacion[] {
        return resources.map(NotificacionAssembler.toEntity);
    }
}