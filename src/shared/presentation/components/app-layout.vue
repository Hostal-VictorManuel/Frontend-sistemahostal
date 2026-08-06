<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import useAuthStore from '@/identidad/application/auth.store';
import useNotificacionesStore from '@/notificaciones/application/notificaciones.store';
import IncidenciaTurnoModal from '@/notificaciones/presentation/components/IncidenciaTurnoModal.vue';

const router = useRouter();
const authStore = useAuthStore();
const notificacionesStore = useNotificacionesStore();
const drawerAbierto = ref(true);

function onLogout() {
  authStore.logout();
  router.push({ name: 'login' });
}

onMounted(() => {
  notificacionesStore.listar('NoLeida');
});
</script>

<template>
  <v-app>
    <v-app-bar color="primary" density="comfortable">
      <v-app-bar-nav-icon @click="drawerAbierto = !drawerAbierto">
        <v-icon icon="mdi-menu" />
        <v-tooltip activator="parent" location="bottom">Mostrar/ocultar menú</v-tooltip>
      </v-app-bar-nav-icon>
      <v-app-bar-title>Sistema Hostal</v-app-bar-title>
      <v-spacer />
      <v-chip class="mr-3" variant="flat" color="white" text-color="primary">
        {{ authStore.usuario?.rol }}
      </v-chip>
      <span class="mr-4">{{ authStore.usuario?.nombreCompleto }}</span>
      <v-btn icon="mdi-logout" variant="text" @click="onLogout">
        <v-icon icon="mdi-logout" />
        <v-tooltip activator="parent" location="bottom">Cerrar sesión</v-tooltip>
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer v-model="drawerAbierto">
      <v-list nav>
        <v-list-item to="/" title="Inicio" prepend-icon="mdi-home" />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/usuarios"
            title="Usuarios"
            prepend-icon="mdi-account-multiple"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/categorias"
            title="Categorías"
            prepend-icon="mdi-shape"
        />
        <v-list-item to="/productos" title="Productos" prepend-icon="mdi-package-variant" />
        <v-list-item to="/metodos-de-pago" title="Métodos de Pago" prepend-icon="mdi-cash-multiple" />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/trabajadores"
            title="Trabajadores"
            prepend-icon="mdi-account-hard-hat-outline"
        />
        <v-list-item to="/mi-turno" title="Mi Turno" prepend-icon="mdi-clock-outline" />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/turnos"
            title="Historial de Turnos"
            prepend-icon="mdi-clock-check-outline"
        />
        <v-list-item to="/pos" title="Punto de Venta" prepend-icon="mdi-point-of-sale" />
        <v-list-item to="/ventas" title="Historial de Ventas" prepend-icon="mdi-receipt-text-outline" />
        <v-list-item to="/habitaciones-pendientes" title="Habitaciones Pendientes" prepend-icon="mdi-bed-outline" />
        <v-list-item to="/trabajadores-con-deuda" title="Trabajadores con Deuda" prepend-icon="mdi-cash-clock" />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/anulaciones"
            title="Anulaciones"
            prepend-icon="mdi-cancel"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/movimientos-inventario"
            title="Historial de Inventario"
            prepend-icon="mdi-clipboard-list-outline"
        />
        <v-list-item to="/reposicion-rapida" title="Reposición Rápida" prepend-icon="mdi-truck-fast-outline" />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/reportes/ventas-por-periodo"
            title="Ventas por Período"
            prepend-icon="mdi-chart-bar"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/reportes/flujo-caja"
            title="Flujo de Caja"
            prepend-icon="mdi-cash-multiple"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/reportes/ventas-por-metodo-pago"
            title="Ventas por Método de Pago"
            prepend-icon="mdi-chart-donut"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/reportes/productos-ranking"
            title="Ranking de Productos"
            prepend-icon="mdi-trophy-outline"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/reportes/desempeno"
            title="Desempeño"
            prepend-icon="mdi-account-clock-outline"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/reportes/actividad-reciente"
            title="Actividad Reciente"
            prepend-icon="mdi-history"
        />
        <v-list-item
            v-if="authStore.usuario?.rol === 'Administrador'"
            to="/auditoria/bitacora"
            title="Bitácora"
            prepend-icon="mdi-book-open-variant"
        />
        <v-list-item to="/notificaciones" title="Notificaciones" prepend-icon="mdi-bell-outline">
          <template #append v-if="notificacionesStore.cantidadNoLeidas">
            <v-chip color="red" size="x-small">{{ notificacionesStore.cantidadNoLeidas }}</v-chip>
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <router-view />
    </v-main>

    <IncidenciaTurnoModal />
  </v-app>
</template>