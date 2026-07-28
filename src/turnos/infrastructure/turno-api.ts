import { BaseApi } from '@/shared/infrastructure/base-api';

export interface TurnoResource {
    id: number;
    usuarioId: number;
    nombreUsuario: string;
    fechaHoraInicio: string;
    fechaHoraFin: string | null;
    estado: string;
}

export interface IncidenciaResource {
    id: number;
    descripcion: string;
    fechaHora: string;
}

export interface TurnoDetalleResource extends TurnoResource {
    incidencias: IncidenciaResource[];
}

export class TurnoApi extends BaseApi {
    iniciar() {
        return this.http.post<void>('/turnos');
    }

    finalizar(id: number) {
        return this.http.patch<void>(`/turnos/${id}/finalizar`);
    }

    registrarIncidencia(id: number, descripcion: string) {
        return this.http.post<void>(`/turnos/${id}/incidencias`, { descripcion });
    }

    listar() {
        return this.http.get<TurnoResource[]>('/turnos');
    }

    obtener(id: number) {
        return this.http.get<TurnoDetalleResource>(`/turnos/${id}`);
    }

    obtenerActivo() {
        return this.http.get<TurnoDetalleResource>('/turnos/activo');
    }
}