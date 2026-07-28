import type { RouteRecordRaw } from 'vue-router';

const CategoriasListView = () => import('./views/CategoriasListView.vue');
const ProductosListView = () => import('./views/ProductosListView.vue');

const catalogoRoutes: RouteRecordRaw[] = [
    { path: 'categorias', name: 'categorias', component: CategoriasListView, meta: { title: 'Categorías', roles: ['Administrador'] } },
    { path: 'productos', name: 'productos', component: ProductosListView, meta: { title: 'Productos' } },
];

export default catalogoRoutes;