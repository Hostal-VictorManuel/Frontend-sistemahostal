import type { RouteRecordRaw } from 'vue-router';

const PosView = () => import('./views/PosView.vue');
const VentasListView = () => import('./views/VentasListView.vue');
const HabitacionesPendientesView = () => import('./views/HabitacionesPendientesView.vue');
const TrabajadoresConDeudaView = () => import('./views/TrabajadoresConDeudaView.vue');

const ventasRoutes: RouteRecordRaw[] = [
    { path: 'pos', name: 'pos', component: PosView, meta: { title: 'Punto de Venta' } },
    { path: 'ventas', name: 'ventas', component: VentasListView, meta: { title: 'Historial de Ventas' } },
    { path: 'habitaciones-pendientes', name: 'habitaciones-pendientes', component: HabitacionesPendientesView, meta: { title: 'Habitaciones Pendientes' } },
    {
        path: 'trabajadores-con-deuda',
        name: 'trabajadores-con-deuda',
        component: TrabajadoresConDeudaView,
        meta: { title: 'Trabajadores con Deuda', roles: ['Administrador'] },
    },
];

export default ventasRoutes;