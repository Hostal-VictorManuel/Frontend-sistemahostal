import type { RouteRecordRaw } from 'vue-router';

const MetodosDePagoListView = () => import('./views/MetodosDePagoListView.vue');

const pagosRoutes: RouteRecordRaw[] = [
    { path: 'metodos-de-pago', name: 'metodos-de-pago', component: MetodosDePagoListView, meta: { title: 'Métodos de Pago' } },
];

export default pagosRoutes;