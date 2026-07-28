import type { RouteRecordRaw } from 'vue-router';

const MovimientosInventarioListView = () => import('./views/MovimientosInventarioListView.vue');
const ReposicionRapidaView = () => import('./views/ReposicionRapidaView.vue');

const inventarioRoutes: RouteRecordRaw[] = [
    {
        path: 'movimientos-inventario',
        name: 'movimientos-inventario',
        component: MovimientosInventarioListView,
        meta: { title: 'Historial de Inventario', roles: ['Administrador'] },
    },
    {
        path: 'reposicion-rapida',
        name: 'reposicion-rapida',
        component: ReposicionRapidaView,
        meta: { title: 'Reposición Rápida' },
    },
];

export default inventarioRoutes;