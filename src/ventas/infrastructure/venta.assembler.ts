import type {
    Venta,
    LineaVenta,
    PagoVenta,
    DescuentoCombo,
    EstadoVenta,
    HabitacionPendiente,
    TrabajadorConDeuda,
} from '@/ventas/domain/model/venta.model';
import type {
    VentaResource,
    LineaVentaResource,
    PagoVentaResource,
    DescuentoComboResource,
    HabitacionPendienteResource,
    TrabajadorConDeudaResource,
} from './venta-api';

export class VentaAssembler {
    static toLinea(resource: LineaVentaResource): LineaVenta {
        return {
            id: resource.id,
            productoId: resource.productoId,
            nombreProducto: resource.nombreProducto,
            cantidad: resource.cantidad,
            precioUnitario: resource.precioUnitario,
            subtotal: resource.subtotal,
        };
    }

    static toPago(resource: PagoVentaResource): PagoVenta {
        return {
            id: resource.id ?? 0,
            metodoDePagoId: resource.metodoDePagoId ?? 0,
            nombreMetodoDePago: resource.nombreMetodoDePago,
            monto: resource.monto,
            referenciaPago: resource.referenciaPago ?? null,
        };
    }

    static toDescuentoCombo(resource: DescuentoComboResource): DescuentoCombo {
        return {
            comboId: resource.comboId,
            nombreCombo: resource.nombreCombo,
            monto: resource.monto,
        };
    }

    static toEntity(resource: VentaResource): Venta {
        return {
            id: resource.id,
            numeroVenta: resource.numeroVenta,
            turnoId: resource.turnoId,
            numeroHabitacion: resource.numeroHabitacion,
            trabajadorId: resource.trabajadorId,
            estado: resource.estado as EstadoVenta,
            observaciones: resource.observaciones ?? null,
            vueltoEfectivo: resource.vueltoEfectivo ?? null,
            lineas: (resource.lineas ?? []).map(VentaAssembler.toLinea),
            pagos: (resource.pagos ?? []).map(VentaAssembler.toPago),
            descuentosCombo: (resource.descuentosCombo ?? []).map(VentaAssembler.toDescuentoCombo),
            total: resource.total,
            fechaHoraInicio: resource.fechaHoraInicio,
            fechaHoraFinalizacion: resource.fechaHoraFinalizacion,
            motivoAnulacion: resource.motivoAnulacion ?? null,
            usuarioAnulacionId: resource.usuarioAnulacionId ?? null,
            nombreUsuarioAnulacion: resource.nombreUsuarioAnulacion ?? null,
            fechaHoraAnulacion: resource.fechaHoraAnulacion ?? null,
            habitacionAnterior: resource.habitacionAnterior ?? null,
            motivoTransferencia: resource.motivoTransferencia ?? null,
            usuarioTransferenciaId: resource.usuarioTransferenciaId ?? null,
            nombreUsuarioTransferencia: resource.nombreUsuarioTransferencia ?? null,
            fechaHoraTransferencia: resource.fechaHoraTransferencia ?? null,
        };
    }

    static toEntities(resources: VentaResource[]): Venta[] {
        return resources.map(VentaAssembler.toEntity);
    }

    static toHabitacionPendiente(resource: HabitacionPendienteResource): HabitacionPendiente {
        return {
            numeroHabitacion: resource.numeroHabitacion,
            cantidadVentasPendientes: resource.cantidadVentasPendientes,
            totalPendiente: resource.totalPendiente,
        };
    }

    static toHabitacionesPendientes(resources: HabitacionPendienteResource[]): HabitacionPendiente[] {
        return resources.map(VentaAssembler.toHabitacionPendiente);
    }

    static toTrabajadorConDeuda(resource: TrabajadorConDeudaResource): TrabajadorConDeuda {
        return {
            trabajadorId: resource.trabajadorId,
            nombreTrabajador: resource.nombreTrabajador,
            cantidadVentasPendientes: resource.cantidadVentasPendientes,
            totalPendiente: resource.totalPendiente,
        };
    }

    static toTrabajadoresConDeuda(resources: TrabajadorConDeudaResource[]): TrabajadorConDeuda[] {
        return resources.map(VentaAssembler.toTrabajadorConDeuda);
    }
}