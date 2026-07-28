import { defineStore } from 'pinia';
import { ref } from 'vue';
import { IdentidadApi } from '@/identidad/infrastructure/identidad-api';
import { UsuarioAssembler } from '@/identidad/infrastructure/usuario.assembler';
import type { UsuarioAdmin, Rol } from '@/identidad/domain/model/usuario.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const identidadApi = new IdentidadApi();

const useUsuariosStore = defineStore('usuarios', () => {
    const usuarios = ref<UsuarioAdmin[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(filtros: { texto?: string; rol?: Rol; estado?: 'Activo' | 'Inactivo' } = {}) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await identidadApi.listarUsuarios(filtros);
            usuarios.value = UsuarioAssembler.toEntities(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la lista de usuarios.');
        }
        finally {
            cargando.value = false;
        }
    }

    async function crear(payload: { nombreCompleto: string; nombreUsuario: string; password: string; rol: Rol }) {
        error.value = '';
        try {
            const response = await identidadApi.crearUsuario(payload);
            usuarios.value.push(UsuarioAssembler.toEntity(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear el usuario.');
            throw err;
        }
    }

    async function actualizar(id: number, payload: { nombreCompleto: string; nombreUsuario: string; rol: Rol }) {
        error.value = '';
        try {
            const response = await identidadApi.actualizarUsuario(id, payload);
            const actualizado = UsuarioAssembler.toEntity(response.data);
            const index = usuarios.value.findIndex((u) => u.id === id);
            if (index !== -1) usuarios.value[index] = actualizado;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo actualizar el usuario.');
            throw err;
        }
    }

    async function activar(id: number) {
        await identidadApi.activarUsuario(id);
        const usuario = usuarios.value.find((u) => u.id === id);
        if (usuario) usuario.estado = 'Activo';
    }

    async function desactivar(id: number) {
        await identidadApi.desactivarUsuario(id);
        const usuario = usuarios.value.find((u) => u.id === id);
        if (usuario) usuario.estado = 'Inactivo';
    }

    async function restablecerPassword(id: number, nuevaPassword: string) {
        await identidadApi.restablecerPassword(id, nuevaPassword);
    }

    return { usuarios, cargando, error, listar, crear, actualizar, activar, desactivar, restablecerPassword };
});

export default useUsuariosStore;