import { defineStore } from 'pinia';
import { ref } from 'vue';
import { MovimientoInventarioApi } from '@/inventario/infrastructure/movimiento-inventario-api';
import { MovimientoInventarioAssembler } from '@/inventario/infrastructure/movimiento-inventario.assembler';
import type { MovimientoInventario } from '@/inventario/domain/model/movimiento-inventario.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const movimientoInventarioApi = new MovimientoInventarioApi();

const useMovimientosInventarioStore = defineStore('movimientosInventario', () => {
    const movimientos = ref<MovimientoInventario[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(filtros: { productoId?: number; fecha?: string } = {}) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await movimientoInventarioApi.listar(filtros);
            movimientos.value = MovimientoInventarioAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el historial de movimientos.');
        } finally {
            cargando.value = false;
        }
    }

    return { movimientos, cargando, error, listar };
});

export default useMovimientosInventarioStore;