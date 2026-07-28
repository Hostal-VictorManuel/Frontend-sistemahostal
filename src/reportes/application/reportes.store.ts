import { defineStore } from 'pinia';
import { ref } from 'vue';
import { ReportesApi } from '@/reportes/infrastructure/reportes-api';
import { VentaPorDiaAssembler } from '@/reportes/infrastructure/venta-por-dia.assembler';
import { FlujoCajaAssembler } from '@/reportes/infrastructure/flujo-caja.assembler';
import { VentaPorMetodoPagoAssembler } from '@/reportes/infrastructure/venta-por-metodo-pago.assembler';
import { ProductoMasVendidoAssembler } from '@/reportes/infrastructure/producto-mas-vendido.assembler';
import { IngresoPorTurnoAssembler } from '@/reportes/infrastructure/ingreso-por-turno.assembler';
import { VentaPorRecepcionistaAssembler } from '@/reportes/infrastructure/venta-por-recepcionista.assembler';
import { VentaPagoMixtoAssembler } from '@/reportes/infrastructure/venta-pago-mixto.assembler';
import { RegistroBitacoraAssembler } from '@/auditoria/infrastructure/registro-bitacora.assembler';
import type { VentaPorDia } from '@/reportes/domain/model/venta-por-dia.model';
import type { FlujoCaja } from '@/reportes/domain/model/flujo-caja.model';
import type { VentaPorMetodoPago } from '@/reportes/domain/model/venta-por-metodo-pago.model';
import type { ProductoMasVendido } from '@/reportes/domain/model/dashboard.model';
import type { IngresoPorTurno } from '@/reportes/domain/model/ingreso-por-turno.model';
import type { VentaPorRecepcionista } from '@/reportes/domain/model/venta-por-recepcionista.model';
import type { VentaPagoMixto } from '@/reportes/domain/model/venta-pago-mixto.model';
import type { RegistroBitacora } from '@/auditoria/domain/model/registro-bitacora.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const reportesApi = new ReportesApi();

const useReportesStore = defineStore('reportes', () => {
    const ventasPorPeriodo = ref<VentaPorDia[]>([]);
    const flujoCaja = ref<FlujoCaja | null>(null);
    const ventasPorMetodoPago = ref<VentaPorMetodoPago[]>([]);
    const productosRanking = ref<ProductoMasVendido[]>([]);
    const ingresosPorTurno = ref<IngresoPorTurno[]>([]);
    const ventasPorRecepcionista = ref<VentaPorRecepcionista[]>([]);
    const ventasPagoMixto = ref<VentaPagoMixto[]>([]);
    const ultimosMovimientos = ref<RegistroBitacora[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function cargarVentasPorPeriodo(desde: string, hasta: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.ventasPorPeriodo({ desde, hasta });
            ventasPorPeriodo.value = VentaPorDiaAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el reporte de ventas por período.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarFlujoCaja(anio: number, mes: number) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.flujoCaja({ anio, mes });
            flujoCaja.value = FlujoCajaAssembler.toEntity(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el flujo de caja.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarVentasPorMetodoPago(desde?: string, hasta?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.ventasPorMetodoPago({ desde, hasta });
            ventasPorMetodoPago.value = VentaPorMetodoPagoAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el reporte por método de pago.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarProductosRanking(orden: 'masVendidos' | 'menorRotacion', desde?: string, hasta?: string, top?: number) {
        cargando.value = true;
        error.value = '';
        try {
            const response =
                orden === 'masVendidos'
                    ? await reportesApi.productosMasVendidos({ desde, hasta, top })
                    : await reportesApi.productosMenorRotacion({ desde, hasta, top });
            productosRanking.value = ProductoMasVendidoAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el ranking de productos.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarIngresosPorTurno(desde?: string, hasta?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.ingresosPorTurno({ desde, hasta });
            ingresosPorTurno.value = IngresoPorTurnoAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el reporte de ingresos por turno.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarVentasPorRecepcionista(desde?: string, hasta?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.ventasPorRecepcionista({ desde, hasta });
            ventasPorRecepcionista.value = VentaPorRecepcionistaAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el reporte por recepcionista.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarVentasPagoMixto(desde?: string, hasta?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.ventasPagoMixto({ desde, hasta });
            ventasPagoMixto.value = VentaPagoMixtoAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el reporte de ventas con pago mixto.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarUltimosMovimientos(cantidad = 10) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.ultimosMovimientos(cantidad);
            ultimosMovimientos.value = RegistroBitacoraAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la actividad reciente.');
        } finally {
            cargando.value = false;
        }
    }

    return {
        ventasPorPeriodo,
        flujoCaja,
        ventasPorMetodoPago,
        productosRanking,
        ingresosPorTurno,
        ventasPorRecepcionista,
        ventasPagoMixto,
        ultimosMovimientos,
        cargando,
        error,
        cargarVentasPorPeriodo,
        cargarFlujoCaja,
        cargarVentasPorMetodoPago,
        cargarProductosRanking,
        cargarIngresosPorTurno,
        cargarVentasPorRecepcionista,
        cargarVentasPagoMixto,
        cargarUltimosMovimientos,
    };
});

export default useReportesStore;