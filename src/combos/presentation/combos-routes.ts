import type { RouteRecordRaw } from 'vue-router';

const PromocionesListView = () => import('./views/PromocionesListView.vue');

const combosRoutes: RouteRecordRaw[] = [
    { path: 'promociones', name: 'promociones', component: PromocionesListView, meta: { title: 'Promociones', roles: ['Administrador'] } },
];

export default combosRoutes;