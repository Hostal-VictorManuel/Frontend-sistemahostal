import type { RouteRecordRaw } from 'vue-router';

const BitacoraListView = () => import('./views/BitacoraListView.vue');

const auditoriaRoutes: RouteRecordRaw[] = [
    {
        path: 'auditoria/bitacora',
        name: 'bitacora',
        component: BitacoraListView,
        meta: { title: 'Bitácora', roles: ['Administrador'] },
    },
];

export default auditoriaRoutes;