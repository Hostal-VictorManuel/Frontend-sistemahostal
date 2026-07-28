export type EstadoTrabajador = 'Activo' | 'Inactivo';

export interface Trabajador {
    id: number;
    nombre: string;
    estado: EstadoTrabajador;
    fechaCreacion: string;
    fechaModificacion: string | null;
}