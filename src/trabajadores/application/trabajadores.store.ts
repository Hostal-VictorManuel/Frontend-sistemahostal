import { defineStore } from 'pinia';
import { ref } from 'vue';
import { TrabajadorApi } from '@/trabajadores/infrastructure/trabajador-api';
import { TrabajadorAssembler } from '@/trabajadores/infrastructure/trabajador.assembler';
import type { Trabajador } from '@/trabajadores/domain/model/trabajador.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const trabajadorApi = new TrabajadorApi();

const useTrabajadoresStore = defineStore('trabajadores', () => {
    const trabajadores = ref<Trabajador[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(texto?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await trabajadorApi.listar({ texto: texto || undefined });
            trabajadores.value = TrabajadorAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la lista de trabajadores.');
        } finally {
            cargando.value = false;
        }
    }

    async function crear(nombre: string) {
        error.value = '';
        try {
            const response = await trabajadorApi.crear({ nombre });
            trabajadores.value.push(TrabajadorAssembler.toEntity(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear el trabajador.');
            throw err;
        }
    }

    async function actualizar(id: number, nombre: string) {
        error.value = '';
        try {
            const response = await trabajadorApi.actualizar(id, { nombre });
            const actualizado = TrabajadorAssembler.toEntity(response.data);
            const index = trabajadores.value.findIndex((t) => t.id === id);
            if (index !== -1) trabajadores.value[index] = actualizado;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo actualizar el trabajador.');
            throw err;
        }
    }

    async function activar(id: number) {
        await trabajadorApi.activar(id);
        const trabajador = trabajadores.value.find((t) => t.id === id);
        if (trabajador) trabajador.estado = 'Activo';
    }

    async function desactivar(id: number) {
        await trabajadorApi.desactivar(id);
        const trabajador = trabajadores.value.find((t) => t.id === id);
        if (trabajador) trabajador.estado = 'Inactivo';
    }

    return { trabajadores, cargando, error, listar, crear, actualizar, activar, desactivar };
});

export default useTrabajadoresStore;