import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import useAuthStore from '@/identidad/application/auth.store';
import type { Rol } from '@/identidad/domain/model/usuario.model';
import catalogoRoutes from '@/catalogo/presentation/catalogo-routes';
import pagosRoutes from '@/pagos/presentation/pagos-routes';
import turnosRoutes from '@/turnos/presentation/turnos-routes';
import ventasRoutes from '@/ventas/presentation/ventas-routes';
import inventarioRoutes from '@/inventario/presentation/inventario-routes';
import reportesRoutes from '@/reportes/presentation/reportes-routes';
import auditoriaRoutes from '@/auditoria/presentation/auditoria-routes';
import notificacionesRoutes from '@/notificaciones/presentation/notificaciones-routes';
import trabajadoresRoutes from '@/trabajadores/presentation/trabajadores-routes';
import combosRoutes from '@/combos/presentation/combos-routes';

const LoginView = () => import('@/identidad/presentation/views/LoginView.vue');
const AppLayout = () => import('@/shared/presentation/components/app-layout.vue');
const DashboardView = () => import('@/reportes/presentation/views/DashboardView.vue');
const UsuariosListView = () => import('@/identidad/presentation/views/UsuariosListView.vue');

declare module 'vue-router' {
    interface RouteMeta {
        title?: string;
        public?: boolean;
        roles?: Rol[];
    }
}

const routes: RouteRecordRaw[] = [
    { path: '/login', name: 'login', component: LoginView, meta: { title: 'Iniciar sesión', public: true } },
    {
        path: '/',
        component: AppLayout,
        children: [
            { path: '', name: 'home', component: DashboardView, meta: { title: 'Inicio' } },
            { path: 'usuarios', name: 'usuarios', component: UsuariosListView, meta: { title: 'Usuarios', roles: ['Administrador'] } },
            ...catalogoRoutes,
            ...pagosRoutes,
            ...turnosRoutes,
            ...ventasRoutes,
            ...inventarioRoutes,
            ...reportesRoutes,
            ...auditoriaRoutes,
            ...notificacionesRoutes,
            ...trabajadoresRoutes,
            ...combosRoutes,
        ],
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to) => {
    document.title = `Sistema Hostal - ${to.meta.title ?? ''}`;

    const authStore = useAuthStore();

    if (!authStore.isAuthenticated && !to.meta.public) {
        return { name: 'login' };
    }

    if (authStore.isAuthenticated && to.name === 'login') {
        return { name: 'home' };
    }

    if (to.meta.roles && !to.meta.roles.includes(authStore.usuario!.rol)) {
        return { name: 'home' };
    }
});

export default router;