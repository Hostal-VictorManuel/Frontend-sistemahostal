export type EstadoTurno = 'Activo' | 'Finalizado';

export interface Incidencia {
    id: number;
    descripcion: string;
    fechaHora: string;
}

export interface Turno {
    id: number;
    nombreUsuario: string;
    fechaHoraInicio: string;
    fechaHoraFin: string | null;
    estado: EstadoTurno;
}

export interface TurnoDetalle extends Turno {
    incidencias: Incidencia[];
}