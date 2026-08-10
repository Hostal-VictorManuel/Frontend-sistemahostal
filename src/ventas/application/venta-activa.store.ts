import { defineStore } from 'pinia';
import { ref } from 'vue';
import { VentaApi } from '@/ventas/infrastructure/venta-api';
import { VentaAssembler } from '@/ventas/infrastructure/venta.assembler';
import { ComboApi } from '@/combos/infrastructure/combo-api';
import { ComboAssembler } from '@/combos/infrastructure/combo.assembler';
import type { Venta } from '@/ventas/domain/model/venta.model';
import type { ComboAplicable } from '@/combos/domain/model/combo.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const ventaApi = new VentaApi();
const comboApi = new ComboApi();

const useVentaActivaStore = defineStore('ventaActiva', () => {
    const venta = ref<Venta | null>(null);
    const cargando = ref(false);
    const error = ref('');
    const combosSugeridos = ref<ComboAplicable[]>([]);

    async function refrescar() {
        if (!venta.value) return;
        const response = await ventaApi.obtener(venta.value.id);
        venta.value = VentaAssembler.toEntity(response.data);
    }

    async function revisarCombos() {
        if (!venta.value) return;

        // si ya había combos aplicados, el carrito cambió — los quitamos y recotizamos desde cero
        if (venta.value.descuentosCombo.length > 0) {
            for (const descuento of venta.value.descuentosCombo) {
                await ventaApi.quitarCombo(venta.value.id, descuento.comboId);
            }
            await refrescar();
        }

        if (!venta.value || !venta.value.lineas.length) {
            combosSugeridos.value = [];
            return;
        }

        const carrito = venta.value.lineas.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad }));
        try {
            const response = await comboApi.cotizar(carrito);
            combosSugeridos.value = ComboAssembler.toAplicables(response.data);
        } catch {
            combosSugeridos.value = [];
        }
    }

    async function aplicarCombo(comboId: number) {
        if (!venta.value) return;
        try {
            await ventaApi.aplicarCombo(venta.value.id, comboId);
            await refrescar();
            combosSugeridos.value = combosSugeridos.value.filter((c) => c.comboId !== comboId);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo aplicar el combo.');
            throw err;
        }
    }

    async function quitarCombo(comboId: number) {
        if (!venta.value) return;
        try {
            await ventaApi.quitarCombo(venta.value.id, comboId);
            await refrescar();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo quitar el combo.');
            throw err;
        }
    }

    function descartarSugerenciasCombo() {
        combosSugeridos.value = [];
    }

    async function iniciar(turnoId: number, opciones: { numeroHabitacion?: string; trabajadorId?: number } = {}) {
        error.value = '';
        cargando.value = true;
        try {
            const response = await ventaApi.iniciar({
                turnoId,
                numeroHabitacion: opciones.numeroHabitacion,
                trabajadorId: opciones.trabajadorId,
            });
            venta.value = VentaAssembler.toEntity(response.data);
            await refrescar();
            combosSugeridos.value = [];
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo iniciar la venta.');
            throw err;
        } finally {
            cargando.value = false;
        }
    }

    async function agregarProducto(productoId: number, cantidad = 1) {
        if (!venta.value) return;
        error.value = '';
        try {
            await ventaApi.agregarProducto(venta.value.id, { productoId, cantidad });
            await refrescar();
            await revisarCombos();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo agregar el producto.');
            throw err;
        }
    }

    async function editarLinea(lineaId: number, nuevaCantidad: number) {
        if (!venta.value) return;
        error.value = '';
        try {
            await ventaApi.editarLinea(venta.value.id, lineaId, { nuevaCantidad });
            await refrescar();
            await revisarCombos();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo modificar la cantidad.');
            throw err;
        }
    }

    async function eliminarLinea(lineaId: number) {
        if (!venta.value) return;
        error.value = '';
        try {
            await ventaApi.eliminarLinea(venta.value.id, lineaId);
            await refrescar();
            await revisarCombos();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo eliminar el producto del carrito.');
            throw err;
        }
    }

    async function actualizarObservaciones(observaciones: string) {
        if (!venta.value) return;
        error.value = '';
        try {
            await ventaApi.actualizarObservaciones(venta.value.id, observaciones);
            await refrescar();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudieron guardar las observaciones.');
            throw err;
        }
    }

    async function cancelar() {
        if (!venta.value) return;
        error.value = '';
        try {
            await ventaApi.cancelar(venta.value.id);
            venta.value = null;
            combosSugeridos.value = [];
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cancelar la venta.');
            throw err;
        }
    }

    async function finalizar(
        pagos: { metodoDePagoId: number; monto: number; referenciaPago?: string }[],
        cargarAHabitacion: boolean,
        cargarATrabajador = false
    ) {
        if (!venta.value) return null;
        error.value = '';
        try {
            const response = await ventaApi.finalizar(venta.value.id, { pagos, cargarAHabitacion, cargarATrabajador });
            const ventaFinalizada = VentaAssembler.toEntity(response.data);
            venta.value = null;
            combosSugeridos.value = [];
            return ventaFinalizada;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo finalizar la venta.');
            throw err;
        }
    }

    function limpiar() {
        venta.value = null;
        error.value = '';
        combosSugeridos.value = [];
    }

    return {
        venta,
        cargando,
        error,
        combosSugeridos,
        iniciar,
        agregarProducto,
        editarLinea,
        eliminarLinea,
        actualizarObservaciones,
        cancelar,
        finalizar,
        aplicarCombo,
        quitarCombo,
        descartarSugerenciasCombo,
        limpiar,
    };
});

export default useVentaActivaStore;