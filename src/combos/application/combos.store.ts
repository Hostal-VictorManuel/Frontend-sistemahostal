import { defineStore } from 'pinia';
import { ref } from 'vue';
import { ComboApi } from '@/combos/infrastructure/combo-api';
import { ComboAssembler } from '@/combos/infrastructure/combo.assembler';
import type { Combo } from '@/combos/domain/model/combo.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const comboApi = new ComboApi();

const useCombosStore = defineStore('combos', () => {
    const combosActivos = ref<Combo[]>([]);
    const combos = ref<Combo[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listarActivos() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await comboApi.listarActivos();
            combosActivos.value = ComboAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudieron cargar las promociones.');
        } finally {
            cargando.value = false;
        }
    }

    async function listar(texto?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await comboApi.listar({ texto: texto || undefined });
            combos.value = ComboAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudieron cargar los combos.');
        } finally {
            cargando.value = false;
        }
    }

    async function crear(payload: {
        nombre: string;
        tipo: string;
        precioCombo: number;
        items: { productoId: number; cantidadRequerida: number }[];
    }) {
        error.value = '';
        try {
            const response = await comboApi.crear(payload);
            combos.value.push(ComboAssembler.toEntity(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear el combo.');
            throw err;
        }
    }

    async function crearComboSemana(payload: {
        nombre: string;
        tipo: string;
        precioCombo: number;
        items: { productoId: number; cantidadRequerida: number }[];
    }) {
        error.value = '';
        try {
            const response = await comboApi.sugerirSemana(payload);
            combos.value.push(ComboAssembler.toEntity(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear el combo de la semana.');
            throw err;
        }
    }

    async function desactivar(id: number) {
        error.value = '';
        try {
            await comboApi.desactivar(id);
            const combo = combos.value.find((c) => c.id === id);
            if (combo) combo.estado = 'Inactivo';
            combosActivos.value = combosActivos.value.filter((c) => c.id !== id);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo desactivar el combo.');
            throw err;
        }
    }

    return { combosActivos, combos, cargando, error, listarActivos, listar, crear, crearComboSemana, desactivar };
});

export default useCombosStore;