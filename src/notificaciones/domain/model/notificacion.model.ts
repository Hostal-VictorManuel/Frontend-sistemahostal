import type { Rol } from '@/identidad/domain/model/usuario.model';

export type EstadoNotificacion = 'NoLeida' | 'Leida';

export interface Notificacion {
    id: number;
    canal: string;
    contenido: string;
    estado: EstadoNotificacion;
    rolDestino: Rol | null;
    fechaRecepcion: string;
}