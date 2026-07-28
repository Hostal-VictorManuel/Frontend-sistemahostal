import type { RouteRecordRaw } from 'vue-router';

const VentasPorPeriodoView = () => import('./views/VentasPorPeriodoView.vue');
const FlujoCajaView = () => import('./views/FlujoCajaView.vue');
const VentasPorMetodoPagoView = () => import('./views/VentasPorMetodoPagoView.vue');
const ProductosRankingView = () => import('./views/ProductosRankingView.vue');
const DesempenoView = () => import('./views/DesempenoView.vue');
const ActividadRecienteView = () => import('./views/ActividadRecienteView.vue');

const reportesRoutes: RouteRecordRaw[] = [
    {
        path: 'reportes/ventas-por-periodo',
        name: 'ventas-por-periodo',
        component: VentasPorPeriodoView,
        meta: { title: 'Ventas por Período', roles: ['Administrador'] },
    },
    {
        path: 'reportes/flujo-caja',
        name: 'flujo-caja',
        component: FlujoCajaView,
        meta: { title: 'Flujo de Caja', roles: ['Administrador'] },
    },
    {
        path: 'reportes/ventas-por-metodo-pago',
        name: 'ventas-por-metodo-pago',
        component: VentasPorMetodoPagoView,
        meta: { title: 'Ventas por Método de Pago', roles: ['Administrador'] },
    },
    {
        path: 'reportes/productos-ranking',
        name: 'productos-ranking',
        component: ProductosRankingView,
        meta: { title: 'Ranking de Productos', roles: ['Administrador'] },
    },
    {
        path: 'reportes/desempeno',
        name: 'desempeno',
        component: DesempenoView,
        meta: { title: 'Desempeño', roles: ['Administrador'] },
    },
    {
        path: 'reportes/actividad-reciente',
        name: 'actividad-reciente',
        component: ActividadRecienteView,
        meta: { title: 'Actividad Reciente', roles: ['Administrador'] },
    },
];

export default reportesRoutes;