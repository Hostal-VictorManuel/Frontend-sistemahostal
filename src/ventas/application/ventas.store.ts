import { defineStore } from 'pinia';
import { ref } from 'vue';
import { VentaApi } from '@/ventas/infrastructure/venta-api';
import { VentaAssembler } from '@/ventas/infrastructure/venta.assembler';
import type { Venta, HabitacionPendiente, TrabajadorConDeuda } from '@/ventas/domain/model/venta.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const ventaApi = new VentaApi();

const useVentasStore = defineStore('ventas', () => {
    const ventas = ref<Venta[]>([]);
    const habitacionesPendientes = ref<HabitacionPendiente[]>([]);
    const consumosHabitacion = ref<Venta[]>([]);
    const trabajadoresConDeuda = ref<TrabajadorConDeuda[]>([]);
    const consumosTrabajador = ref<Venta[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(filtros: { fecha?: string; numeroVenta?: string; turnoId?: number; estado?: string } = {}) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await ventaApi.listar(filtros);
            ventas.value = VentaAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el historial de ventas.');
        } finally {
            cargando.value = false;
        }
    }

    async function obtenerDetalle(id: number): Promise<Venta> {
        const response = await ventaApi.obtener(id);
        return VentaAssembler.toEntity(response.data);
    }

    async function anular(id: number, motivo: string) {
        error.value = '';
        try {
            const response = await ventaApi.anular(id, motivo);
            const anulada = VentaAssembler.toEntity(response.data);
            const index = ventas.value.findIndex((v) => v.id === id);
            if (index !== -1) ventas.value[index] = anulada;
            return anulada;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo anular la venta.');
            throw err;
        }
    }

    async function listarHabitacionesPendientes() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await ventaApi.habitacionesPendientes();
            habitacionesPendientes.value = VentaAssembler.toHabitacionesPendientes(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudieron cargar las habitaciones pendientes.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarConsumosHabitacion(numeroHabitacion: string) {
        error.value = '';
        try {
            const response = await ventaApi.consumosPorHabitacion(numeroHabitacion);
            consumosHabitacion.value = VentaAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el detalle de la habitación.');
            throw err;
        }
    }

    async function marcarHabitacionPagada(
        id: number,
        pagos: { metodoDePagoId: number; monto: number; referenciaPago?: string }[]
    ) {
        error.value = '';
        try {
            await ventaApi.marcarPagada(id, pagos);
            consumosHabitacion.value = consumosHabitacion.value.filter((v) => v.id !== id);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo marcar la venta como pagada.');
            throw err;
        }
    }

    async function pagarTodaLaHabitacion(
        numeroHabitacion: string,
        pagos: { metodoDePagoId: number; monto: number; referenciaPago?: string }[]
    ): Promise<{ cantidad: number; total: number }> {
        error.value = '';
        try {
            const response = await ventaApi.consumosPorHabitacion(numeroHabitacion);
            const ventasAPagar = response.data;
            const colaPagos = pagos.map((p) => ({ ...p }));
            let total = 0;

            for (const ventaResource of ventasAPagar) {
                let restante = ventaResource.total;
                const pagosVenta: { metodoDePagoId: number; monto: number; referenciaPago?: string }[] = [];

                while (restante > 0.001 && colaPagos.length) {
                    const pago = colaPagos[0];
                    if (!pago) break;

                    const monto = Math.min(pago.monto, restante);
                    pagosVenta.push({ metodoDePagoId: pago.metodoDePagoId, monto, referenciaPago: pago.referenciaPago });
                    pago.monto -= monto;
                    restante -= monto;
                    if (pago.monto <= 0.001) colaPagos.shift();
                }

                await ventaApi.marcarPagada(ventaResource.id, pagosVenta);
                total += ventaResource.total;
            }

            await listarHabitacionesPendientes();
            return { cantidad: ventasAPagar.length, total };
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo pagar la deuda completa de la habitación.');
            throw err;
        }
    }

    async function transferirTodaLaHabitacion(
        numeroHabitacionActual: string,
        numeroHabitacionNueva: string,
        motivo: string
    ): Promise<number> {
        error.value = '';
        try {
            const response = await ventaApi.consumosPorHabitacion(numeroHabitacionActual);
            const ventasAMover = response.data;
            for (const ventaResource of ventasAMover) {
                await ventaApi.transferirHabitacion(ventaResource.id, numeroHabitacionNueva, motivo);
            }
            await listarHabitacionesPendientes();
            return ventasAMover.length;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo transferir la habitación.');
            throw err;
        }
    }

    async function listarTrabajadoresConDeuda() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await ventaApi.trabajadoresConDeuda();
            trabajadoresConDeuda.value = VentaAssembler.toTrabajadoresConDeuda(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudieron cargar los trabajadores con deuda.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarConsumosTrabajador(trabajadorId: number) {
        error.value = '';
        try {
            const response = await ventaApi.consumosPorTrabajador(trabajadorId);
            consumosTrabajador.value = VentaAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el detalle del trabajador.');
            throw err;
        }
    }

    async function marcarTrabajadorPagada(
        id: number,
        pagos: { metodoDePagoId: number; monto: number; referenciaPago?: string }[]
    ) {
        error.value = '';
        try {
            await ventaApi.marcarPagada(id, pagos);
            consumosTrabajador.value = consumosTrabajador.value.filter((v) => v.id !== id);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo marcar la venta como pagada.');
            throw err;
        }
    }

    async function marcarDeudaTrabajadorPagada(trabajadorId: number, metodoDePagoId: number): Promise<number> {
        error.value = '';
        try {
            const response = await ventaApi.marcarPagadoTrabajador(trabajadorId, metodoDePagoId);
            trabajadoresConDeuda.value = trabajadoresConDeuda.value.filter((t) => t.trabajadorId !== trabajadorId);
            return response.data.ventasCerradas;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo registrar el pago del trabajador.');
            throw err;
        }
    }

    async function cerrarMesTrabajadores(metodoDePagoId: number): Promise<number> {
        error.value = '';
        try {
            const response = await ventaApi.cerrarMesTrabajadores(metodoDePagoId);
            trabajadoresConDeuda.value = [];
            return response.data.ventasCerradas;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cerrar el mes de trabajadores.');
            throw err;
        }
    }

    return {
        ventas,
        habitacionesPendientes,
        consumosHabitacion,
        trabajadoresConDeuda,
        consumosTrabajador,
        cargando,
        error,
        listar,
        obtenerDetalle,
        anular,
        listarHabitacionesPendientes,
        cargarConsumosHabitacion,
        marcarHabitacionPagada,
        pagarTodaLaHabitacion,
        transferirTodaLaHabitacion,
        listarTrabajadoresConDeuda,
        cargarConsumosTrabajador,
        marcarTrabajadorPagada,
        marcarDeudaTrabajadorPagada,
        cerrarMesTrabajadores,
    };
});

export default useVentasStore;