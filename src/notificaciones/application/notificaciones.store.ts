import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { NotificacionApi } from '@/notificaciones/infrastructure/notificacion-api';
import { NotificacionAssembler } from '@/notificaciones/infrastructure/notificacion.assembler';
import type { Notificacion } from '@/notificaciones/domain/model/notificacion.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const notificacionApi = new NotificacionApi();

const useNotificacionesStore = defineStore('notificaciones', () => {
    const notificaciones = ref<Notificacion[]>([]);
    const cargando = ref(false);
    const error = ref('');

    const cantidadNoLeidas = computed(() => notificaciones.value.filter((n) => n.estado === 'NoLeida').length);

    const incidenciasPendientes = computed(() =>
        notificaciones.value.filter((n) => n.canal === 'IncidenciaTurno' && n.estado === 'NoLeida')
    );

    async function listar(estado?: 'NoLeida' | 'Leida') {
        cargando.value = true;
        error.value = '';
        try {
            const response = await notificacionApi.listar({ estado });
            notificaciones.value = NotificacionAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudieron cargar las notificaciones.');
        } finally {
            cargando.value = false;
        }
    }

    async function marcarLeida(id: number) {
        try {
            await notificacionApi.marcarLeida(id);
            const notificacion = notificaciones.value.find((n) => n.id === id);
            if (notificacion) notificacion.estado = 'Leida';
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo marcar la notificación como leída.');
            throw err;
        }
    }

    return { notificaciones, cargando, error, cantidadNoLeidas, incidenciasPendientes, listar, marcarLeida };
});

export default useNotificacionesStore;