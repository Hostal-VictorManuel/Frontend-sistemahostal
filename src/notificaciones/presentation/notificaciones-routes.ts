import type { RouteRecordRaw } from 'vue-router';

const NotificacionesListView = () => import('./views/NotificacionesListView.vue');

const notificacionesRoutes: RouteRecordRaw[] = [
    {
        path: 'notificaciones',
        name: 'notificaciones',
        component: NotificacionesListView,
        meta: { title: 'Notificaciones' },
    },
];

export default notificacionesRoutes;