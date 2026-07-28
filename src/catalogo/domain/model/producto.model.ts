export type EstadoProducto = 'Activo' | 'Inactivo';

// Shape liviano — lo que devuelve el listado, sin categoriaId ni fechas
export interface ProductoResumen {
    id: number;
    codigoBarras: string;
    nombre: string;
    categoria: string;
    precio: number;
    stockActual: number;
    stockMinimo: number;
    estado: EstadoProducto;
}

// Shape completo — lo que devuelve GET /{id}, necesario para editar (trae categoriaId)
export interface ProductoDetalle {
    id: number;
    codigoBarras: string;
    nombre: string;
    categoriaId: number;
    categoria: string;
    precio: number;
    stockActual: number;
    stockMinimo: number;
    imagenUrl: string | null;
    estado: EstadoProducto;
    fechaCreacion: string;
}