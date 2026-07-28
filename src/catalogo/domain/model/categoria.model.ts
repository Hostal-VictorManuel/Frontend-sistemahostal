export type EstadoCategoria = 'Activa' | 'Inactiva';

export interface Categoria {
    id: number;
    nombre: string;
    estado: EstadoCategoria;
    cantidadProductos: number;
    fechaCreacion: string;
}