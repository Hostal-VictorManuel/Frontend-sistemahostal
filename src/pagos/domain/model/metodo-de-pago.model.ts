export type EstadoMetodoDePago = 'Activo' | 'Inactivo';

export interface MetodoDePago {
    id: number;
    nombre: string;
    estado: EstadoMetodoDePago;
}