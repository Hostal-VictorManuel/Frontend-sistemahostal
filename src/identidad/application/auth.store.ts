import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { IdentidadApi } from '@/identidad/infrastructure/identidad-api';
import type { Usuario } from '@/identidad/domain/model/usuario.model';
import { TOKEN_KEY, USUARIO_KEY } from '@/shared/utils/storage-keys';

const identidadApi = new IdentidadApi();

function readStoredUsuario(): Usuario | null {
    const raw = localStorage.getItem(USUARIO_KEY);
    return raw ? (JSON.parse(raw) as Usuario) : null;
}

const useAuthStore = defineStore('auth', () => {
    const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '');
    const usuario = ref<Usuario | null>(readStoredUsuario());
    const error = ref<string>('');

    const isAuthenticated = computed(() => !!token.value);

    function persist(u: Usuario, jwt: string) {
        usuario.value = u;
        token.value = jwt;
        localStorage.setItem(TOKEN_KEY, jwt);
        localStorage.setItem(USUARIO_KEY, JSON.stringify(u));
    }

    async function login(nombreUsuario: string, password: string) {
        error.value = '';
        try {
            const response = await identidadApi.login(nombreUsuario, password);
            const { token: jwt, nombreCompleto, rol } = response.data;
            const authenticatedUser: Usuario = { nombreCompleto, nombreUsuario, rol };
            persist(authenticatedUser, jwt);
            return authenticatedUser;
        } catch (err: any) {
            error.value = err.response?.data?.message || 'Usuario o contraseña incorrectos.';
            throw err;
        }
    }

    function logout() {
        identidadApi.logout().catch(() => {});
        usuario.value = null;
        token.value = '';
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USUARIO_KEY);
    }

    return { token, usuario, error, isAuthenticated, login, logout };
});

export default useAuthStore;