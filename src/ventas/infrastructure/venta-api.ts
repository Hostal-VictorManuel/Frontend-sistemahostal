import { BaseApi } from '@/shared/infrastructure/base-api';

export interface LineaVentaResource {
    id: number;
    productoId: number;
    nombreProducto: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
}

export interface PagoVentaResource {
    id?: number;
    metodoDePagoId?: number;
    nombreMetodoDePago: string;
    monto: number;
    referenciaPago?: string | null;
}

export interface DescuentoComboResource {
    comboId: number;
    nombreCombo: string;
    monto: number;
}

export interface VentaResource {
    id: number;
    numeroVenta: string;
    turnoId: number;
    numeroHabitacion: string | null;
    trabajadorId: number | null;
    estado: string;
    observaciones: string | null;
    vueltoEfectivo: number | null;
    lineas: LineaVentaResource[];
    pagos: PagoVentaResource[];
    descuentosCombo?: DescuentoComboResource[];
    total: number;
    fechaHoraInicio: string;
    fechaHoraFinalizacion: string | null;
    motivoAnulacion: string | null;
    usuarioAnulacionId: number | null;
    nombreUsuarioAnulacion: string | null;
    fechaHoraAnulacion: string | null;
    habitacionAnterior?: string | null;
    motivoTransferencia?: string | null;
    usuarioTransferenciaId?: number | null;
    nombreUsuarioTransferencia?: string | null;
    fechaHoraTransferencia?: string | null;
}

export interface IniciarVentaRequest {
    turnoId: number;
    numeroHabitacion?: string;
    trabajadorId?: number;
}

export interface AgregarProductoRequest {
    productoId: number;
    cantidad: number;
}

export interface EditarLineaRequest {
    nuevaCantidad: number;
}

export interface PagoRequest {
    metodoDePagoId: number;
    monto: number;
    referenciaPago?: string;
}

export interface FinalizarVentaRequest {
    pagos: PagoRequest[];
    cargarAHabitacion: boolean;
    cargarATrabajador: boolean;
}

export interface FiltrosVenta {
    fecha?: string;
    numeroVenta?: string;
    turnoId?: number;
    estado?: string;
}

export interface HabitacionPendienteResource {
    numeroHabitacion: string;
    cantidadVentasPendientes: number;
    totalPendiente: number;
}

export interface TrabajadorConDeudaResource {
    trabajadorId: number;
    nombreTrabajador: string;
    cantidadVentasPendientes: number;
    totalPendiente: number;
}

export interface CerrarMesTrabajadoresResponse {
    ventasCerradas: number;
}

export class VentaApi extends BaseApi {
    iniciar(payload: IniciarVentaRequest) {
        return this.http.post<VentaResource>('/ventas', payload);
    }

    agregarProducto(ventaId: number, payload: AgregarProductoRequest) {
        return this.http.post<VentaResource>(`/ventas/${ventaId}/productos`, payload);
    }

    editarLinea(ventaId: number, lineaId: number, payload: EditarLineaRequest) {
        return this.http.put<VentaResource>(`/ventas/${ventaId}/lineas/${lineaId}`, payload);
    }

    eliminarLinea(ventaId: number, lineaId: number) {
        return this.http.delete<VentaResource>(`/ventas/${ventaId}/lineas/${lineaId}`);
    }

    actualizarObservaciones(ventaId: number, observaciones: string) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/observaciones`, { observaciones });
    }

    cancelar(ventaId: number) {
        return this.http.patch<void>(`/ventas/${ventaId}/cancelar`);
    }

    finalizar(ventaId: number, payload: FinalizarVentaRequest) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/finalizar`, payload);
    }

    marcarPagada(ventaId: number, pagos: PagoRequest[]) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/marcar-pagada`, { pagos });
    }

    anular(ventaId: number, motivo: string) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/anular`, { motivo });
    }

    transferirHabitacion(ventaId: number, numeroHabitacionNueva: string, motivo: string) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/transferir-habitacion`, {
            numeroHabitacionNueva,
            motivo,
        });
    }

    aplicarCombo(ventaId: number, comboId: number) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/aplicar-combo`, { comboId });
    }

    quitarCombo(ventaId: number, comboId: number) {
        return this.http.patch<VentaResource>(`/ventas/${ventaId}/quitar-combo`, { comboId });
    }

    listar(filtros: FiltrosVenta = {}) {
        return this.http.get<VentaResource[]>('/ventas', { params: filtros });
    }

    obtener(id: number) {
        return this.http.get<VentaResource>(`/ventas/${id}`);
    }

    habitacionesPendientes() {
        return this.http.get<HabitacionPendienteResource[]>('/ventas/habitaciones-pendientes');
    }

    consumosPorHabitacion(numeroHabitacion: string) {
        return this.http.get<VentaResource[]>(`/ventas/habitaciones/${numeroHabitacion}/consumos`);
    }

    trabajadoresConDeuda() {
        return this.http.get<TrabajadorConDeudaResource[]>('/ventas/trabajadores-con-deuda');
    }

    consumosPorTrabajador(trabajadorId: number) {
        return this.http.get<VentaResource[]>(`/ventas/trabajadores/${trabajadorId}/consumos`);
    }

    marcarPagadoTrabajador(trabajadorId: number, metodoDePagoId: number) {
        return this.http.patch<CerrarMesTrabajadoresResponse>(`/ventas/trabajadores/${trabajadorId}/marcar-pagado`, {
            metodoDePagoId,
        });
    }

    cerrarMesTrabajadores(metodoDePagoId: number) {
        return this.http.post<CerrarMesTrabajadoresResponse>('/ventas/trabajadores/cerrar-mes', { metodoDePagoId });
    }
}