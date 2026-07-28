export interface IngresoPorTurno {
    turnoId: number;
    nombreUsuario: string;
    fechaHoraInicio: string;
    fechaHoraFin: string | null;
    total: number;
}