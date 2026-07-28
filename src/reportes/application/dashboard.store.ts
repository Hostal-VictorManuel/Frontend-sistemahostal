import { defineStore } from 'pinia';
import { ref } from 'vue';
import { ReportesApi } from '@/reportes/infrastructure/reportes-api';
import { DashboardAssembler } from '@/reportes/infrastructure/dashboard.assembler';
import type { DashboardRecepcionista, DashboardAdministrador } from '@/reportes/domain/model/dashboard.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const reportesApi = new ReportesApi();

const useDashboardStore = defineStore('dashboard', () => {
    const dashboardRecepcionista = ref<DashboardRecepcionista | null>(null);
    const dashboardAdministrador = ref<DashboardAdministrador | null>(null);
    const cargando = ref(false);
    const error = ref('');

    async function cargarRecepcionista() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.dashboardRecepcionista();
            dashboardRecepcionista.value = DashboardAssembler.toRecepcionista(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el dashboard.');
        } finally {
            cargando.value = false;
        }
    }

    async function cargarAdministrador() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await reportesApi.dashboardAdministrador();
            dashboardAdministrador.value = DashboardAssembler.toAdministrador(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el dashboard.');
        } finally {
            cargando.value = false;
        }
    }

    return { dashboardRecepcionista, dashboardAdministrador, cargando, error, cargarRecepcionista, cargarAdministrador };
});

export default useDashboardStore;