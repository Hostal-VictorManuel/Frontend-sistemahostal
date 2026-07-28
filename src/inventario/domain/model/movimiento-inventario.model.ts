export type TipoMovimiento = 'Ingreso' | 'Ajuste' | 'Salida';

export interface MovimientoInventario {
    id: number;
    productoId: number;
    nombreProducto: string;
    tipo: TipoMovimiento;
    cantidad: number;
    motivo: string | null;
    ventaId: number | null;
    usuarioId: number;
    nombreUsuario: string;
    fechaHora: string;
}