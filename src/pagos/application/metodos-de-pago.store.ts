import { defineStore } from 'pinia';
import { ref } from 'vue';
import { MetodoDePagoApi } from '@/pagos/infrastructure/metodo-de-pago-api';
import { MetodoDePagoAssembler } from '@/pagos/infrastructure/metodo-de-pago.assembler';
import type { MetodoDePago } from '@/pagos/domain/model/metodo-de-pago.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const metodoDePagoApi = new MetodoDePagoApi();

const useMetodosDePagoStore = defineStore('metodosDePago', () => {
    const metodosDePago = ref<MetodoDePago[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(texto?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await metodoDePagoApi.listar({ texto: texto || undefined });
            metodosDePago.value = MetodoDePagoAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la lista de métodos de pago.');
        } finally {
            cargando.value = false;
        }
    }

    async function crear(nombre: string) {
        error.value = '';
        try {
            const response = await metodoDePagoApi.crear({ nombre });
            metodosDePago.value.push(MetodoDePagoAssembler.toEntity(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear el método de pago.');
            throw err;
        }
    }

    async function actualizar(id: number, nombre: string) {
        error.value = '';
        try {
            const response = await metodoDePagoApi.actualizar(id, { nombre });
            const actualizado = MetodoDePagoAssembler.toEntity(response.data);
            const index = metodosDePago.value.findIndex((m) => m.id === id);
            if (index !== -1) metodosDePago.value[index] = actualizado;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo actualizar el método de pago.');
            throw err;
        }
    }

    async function activar(id: number) {
        await metodoDePagoApi.activar(id);
        const metodo = metodosDePago.value.find((m) => m.id === id);
        if (metodo) metodo.estado = 'Activo';
    }

    async function desactivar(id: number) {
        await metodoDePagoApi.desactivar(id);
        const metodo = metodosDePago.value.find((m) => m.id === id);
        if (metodo) metodo.estado = 'Inactivo';
    }

    return { metodosDePago, cargando, error, listar, crear, actualizar, activar, desactivar };
});

export default useMetodosDePagoStore;