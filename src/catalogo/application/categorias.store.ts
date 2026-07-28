import { defineStore } from 'pinia';
import { ref } from 'vue';
import { CategoriaApi } from '@/catalogo/infrastructure/categoria-api';
import { CategoriaAssembler } from '@/catalogo/infrastructure/categoria.assembler';
import type { Categoria } from '@/catalogo/domain/model/categoria.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const categoriaApi = new CategoriaApi();

const useCategoriasStore = defineStore('categorias', () => {
    const categorias = ref<Categoria[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(texto?: string) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await categoriaApi.listar({ texto: texto || undefined });
            categorias.value = CategoriaAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la lista de categorías.');
        } finally {
            cargando.value = false;
        }
    }

    async function crear(nombre: string) {
        error.value = '';
        try {
            const response = await categoriaApi.crear({ nombre });
            categorias.value.push(CategoriaAssembler.toEntity(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear la categoría.');
            throw err;
        }
    }

    async function actualizar(id: number, nombre: string) {
        error.value = '';
        try {
            const response = await categoriaApi.actualizar(id, { nombre });
            const actualizada = CategoriaAssembler.toEntity(response.data);
            const index = categorias.value.findIndex((c) => c.id === id);
            if (index !== -1) categorias.value[index] = actualizada;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo actualizar la categoría.');
            throw err;
        }
    }

    async function activar(id: number) {
        await categoriaApi.activar(id);
        const categoria = categorias.value.find((c) => c.id === id);
        if (categoria) categoria.estado = 'Activa';
    }

    async function desactivar(id: number) {
        await categoriaApi.desactivar(id);
        const categoria = categorias.value.find((c) => c.id === id);
        if (categoria) categoria.estado = 'Inactiva';
    }

    return { categorias, cargando, error, listar, crear, actualizar, activar, desactivar };
});

export default useCategoriasStore;