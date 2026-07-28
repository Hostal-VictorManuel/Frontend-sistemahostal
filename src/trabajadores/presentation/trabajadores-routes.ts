import type { RouteRecordRaw } from 'vue-router';

const TrabajadoresListView = () => import('./views/TrabajadoresListView.vue');

const trabajadoresRoutes: RouteRecordRaw[] = [
    { path: 'trabajadores', name: 'trabajadores', component: TrabajadoresListView, meta: { title: 'Trabajadores', roles: ['Administrador'] } },
];

export default trabajadoresRoutes;