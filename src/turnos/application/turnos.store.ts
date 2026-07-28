import { defineStore } from 'pinia';
import { ref } from 'vue';
import { TurnoApi } from '@/turnos/infrastructure/turno-api';
import { TurnoAssembler } from '@/turnos/infrastructure/turno.assembler';
import type { Turno, TurnoDetalle } from '@/turnos/domain/model/turno.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const turnoApi = new TurnoApi();

const useTurnosStore = defineStore('turnos', () => {
    const turnoActivo = ref<TurnoDetalle | null>(null);
    const turnos = ref<Turno[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function cargarActivo() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await turnoApi.obtenerActivo();
            turnoActivo.value = TurnoAssembler.toDetalle(response.data);
        } catch (err: any) {
            if (err.response?.status === 404) {
                turnoActivo.value = null;
            } else {
                error.value = extraerMensajeError(err, 'No se pudo verificar el turno activo.');
            }
        } finally {
            cargando.value = false;
        }
    }

    async function iniciar() {
        error.value = '';
        try {
            await turnoApi.iniciar();
            await cargarActivo();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo iniciar el turno.');
            throw err;
        }
    }

    async function finalizar(id: number) {
        error.value = '';
        try {
            await turnoApi.finalizar(id);
            turnoActivo.value = null;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo finalizar el turno.');
            throw err;
        }
    }

    async function registrarIncidencia(id: number, descripcion: string) {
        error.value = '';
        try {
            await turnoApi.registrarIncidencia(id, descripcion);
            await cargarActivo();
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo registrar la incidencia.');
            throw err;
        }
    }

    async function listarHistorial() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await turnoApi.listar();
            turnos.value = TurnoAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el historial de turnos.');
        } finally {
            cargando.value = false;
        }
    }

    async function obtenerDetalle(id: number): Promise<TurnoDetalle> {
        const response = await turnoApi.obtener(id);
        return TurnoAssembler.toDetalle(response.data);
    }

    return {
        turnoActivo,
        turnos,
        cargando,
        error,
        cargarActivo,
        iniciar,
        finalizar,
        registrarIncidencia,
        listarHistorial,
        obtenerDetalle,
    };
});

export default useTurnosStore;