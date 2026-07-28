import { defineStore } from 'pinia';
import { ref } from 'vue';
import { RegistroBitacoraApi } from '@/auditoria/infrastructure/registro-bitacora-api';
import { RegistroBitacoraAssembler } from '@/auditoria/infrastructure/registro-bitacora.assembler';
import type { RegistroBitacora } from '@/auditoria/domain/model/registro-bitacora.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const registroBitacoraApi = new RegistroBitacoraApi();

const useBitacoraStore = defineStore('bitacora', () => {
    const registros = ref<RegistroBitacora[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(filtros: { usuarioId?: number; fecha?: string; tipoOperacion?: string; modulo?: string } = {}) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await registroBitacoraApi.listar(filtros);
            registros.value = RegistroBitacoraAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la bitácora.');
        } finally {
            cargando.value = false;
        }
    }

    return { registros, cargando, error, listar };
});

export default useBitacoraStore;