export type EstadoVenta = 'EnProceso' | 'Cancelada' | 'Pagada' | 'Pendiente' | 'Anulada';

export interface LineaVenta {
    id: number;
    productoId: number;
    nombreProducto: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
}

export interface PagoVenta {
    id: number;
    metodoDePagoId: number;
    nombreMetodoDePago: string;
    monto: number;
    referenciaPago: string | null;
}

export interface DescuentoCombo {
    comboId: number;
    nombreCombo: string;
    monto: number;
}

export interface Venta {
    id: number;
    numeroVenta: string;
    turnoId: number;
    numeroHabitacion: string | null;
    trabajadorId: number | null;
    estado: EstadoVenta;
    observaciones: string | null;
    vueltoEfectivo: number | null;
    lineas: LineaVenta[];
    pagos: PagoVenta[];
    descuentosCombo: DescuentoCombo[];
    total: number;
    fechaHoraInicio: string;
    fechaHoraFinalizacion: string | null;
    motivoAnulacion: string | null;
    usuarioAnulacionId: number | null;
    nombreUsuarioAnulacion: string | null;
    fechaHoraAnulacion: string | null;
    habitacionAnterior: string | null;
    motivoTransferencia: string | null;
    usuarioTransferenciaId: number | null;
    nombreUsuarioTransferencia: string | null;
    fechaHoraTransferencia: string | null;
}

export interface HabitacionPendiente {
    numeroHabitacion: string;
    cantidadVentasPendientes: number;
    totalPendiente: number;
}

export interface TrabajadorConDeuda {
    trabajadorId: number;
    nombreTrabajador: string;
    cantidadVentasPendientes: number;
    totalPendiente: number;
}