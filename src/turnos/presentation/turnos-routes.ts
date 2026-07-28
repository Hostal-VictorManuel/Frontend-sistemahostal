import type { RouteRecordRaw } from 'vue-router';

const TurnoActivoView = () => import('./views/TurnoActivoView.vue');
const TurnosHistorialView = () => import('./views/TurnosHistorialView.vue');

const turnosRoutes: RouteRecordRaw[] = [
    { path: 'mi-turno', name: 'mi-turno', component: TurnoActivoView, meta: { title: 'Mi Turno' } },
    { path: 'turnos', name: 'turnos', component: TurnosHistorialView, meta: { title: 'Historial de Turnos', roles: ['Administrador'] } },
];

export default turnosRoutes;