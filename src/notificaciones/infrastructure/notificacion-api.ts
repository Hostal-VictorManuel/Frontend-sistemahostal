import { BaseApi } from '@/shared/infrastructure/base-api';

export interface NotificacionResource {
    id: number;
    canal: string;
    contenido: string;
    estado: string;
    rolDestino: string | null;
    fechaRecepcion: string;
}

export interface FiltrosNotificacion {
    estado?: 'NoLeida' | 'Leida';
}

export class NotificacionApi extends BaseApi {
    listar(filtros: FiltrosNotificacion = {}) {
        return this.http.get<NotificacionResource[]>('/notificaciones', { params: filtros });
    }

    marcarLeida(id: number) {
        return this.http.patch<void>(`/notificaciones/${id}/leida`);
    }
}