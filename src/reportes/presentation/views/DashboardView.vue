<script setup lang="ts">
import { computed, onMounted } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import useAuthStore from '@/identidad/application/auth.store';
import useDashboardStore from '@/reportes/application/dashboard.store';
import useReportesStore from '@/reportes/application/reportes.store';
import useVentasStore from '@/ventas/application/ventas.store';
import useCombosStore from '@/combos/application/combos.store';

const authStore = useAuthStore();
const dashboardStore = useDashboardStore();
const reportesStore = useReportesStore();
const ventasStore = useVentasStore();
const combosStore = useCombosStore();

const esAdministrador = computed(() => authStore.usuario?.rol === 'Administrador');

const seriesTopProductos = computed(() => [
  {
    name: 'Cantidad vendida',
    data: dashboardStore.dashboardAdministrador?.topProductosMasVendidos.map((p) => p.cantidadVendida) ?? [],
  },
]);

const categoriasTopProductos = computed(
    () => dashboardStore.dashboardAdministrador?.topProductosMasVendidos.map((p) => p.nombreProducto) ?? []
);

const opcionesGraficoTopProductos = computed(() => ({
  chart: { toolbar: { show: false } },
  xaxis: { categories: categoriasTopProductos.value },
  plotOptions: { bar: { borderRadius: 4, horizontal: true } },
  colors: ['#1976D2'],
}));

const totalPendienteHabitaciones = computed(() =>
    ventasStore.habitacionesPendientes.reduce((acc, h) => acc + h.totalPendiente, 0)
);

function formatearFechaFin(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' }) : null;
}

onMounted(() => {
  if (esAdministrador.value) {
    dashboardStore.cargarAdministrador();
    reportesStore.cargarProductosRanking('menorRotacion', undefined, undefined, 5);
  } else {
    dashboardStore.cargarRecepcionista();
  }
  ventasStore.listarHabitacionesPendientes();
  combosStore.listarActivos();
});
</script>

<template>
  <v-container fluid>
    <h1 class="text-h5 mb-4">Hola, {{ authStore.usuario?.nombreCompleto }}</h1>

    <v-alert v-if="dashboardStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ dashboardStore.error }}
    </v-alert>

    <v-row v-if="combosStore.combosActivos.length" class="mb-2">
      <v-col cols="12">
        <v-card>
          <v-card-title>Promociones activas</v-card-title>
          <v-card-text>
            <v-row>
              <v-col v-for="combo in combosStore.combosActivos" :key="combo.id" cols="12" sm="6" md="4">
                <v-card variant="outlined">
                  <v-card-title class="d-flex justify-space-between align-center text-body-1">
                    {{ combo.nombre }}
                    <v-chip :color="combo.categoria === 'ComboDeLaSemana' ? 'purple' : 'blue-grey'" size="x-small">
                      {{ combo.categoria === 'ComboDeLaSemana' ? 'De la semana' : 'Permanente' }}
                    </v-chip>
                  </v-card-title>
                  <v-card-text>
                    <p class="text-h6 mb-1">S/ {{ combo.precioCombo.toFixed(2) }}</p>
                    <p class="text-caption text-medium-emphasis">
                      {{ combo.items.map((i) => `${i.cantidadRequerida} × ${i.nombreProducto}`).join(' + ') }}
                    </p>
                    <p v-if="combo.fechaFinVigencia" class="text-caption text-warning mt-1">
                      Vigente hasta {{ formatearFechaFin(combo.fechaFinVigencia) }}
                    </p>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <template v-if="!esAdministrador && dashboardStore.dashboardRecepcionista">
      <v-row>
        <v-col cols="12" md="4">
          <v-card>
            <v-card-text class="text-center">
              <p class="text-medium-emphasis">Ventas de hoy</p>
              <p class="text-h4">{{ dashboardStore.dashboardRecepcionista.cantidadVentasHoy }}</p>
              <p class="text-body-2">S/ {{ dashboardStore.dashboardRecepcionista.totalVentasHoy.toFixed(2) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="4">
          <v-card>
            <v-card-text class="text-center">
              <p class="text-medium-emphasis">Productos vendidos hoy</p>
              <p class="text-h4">{{ dashboardStore.dashboardRecepcionista.productosVendidosHoy }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="4">
          <v-card to="/pos" link>
            <v-card-text class="text-center">
              <v-icon icon="mdi-point-of-sale" size="36" color="primary" class="mb-2" />
              <p class="text-h6">Nueva venta</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-row class="mt-2">
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Productos con stock crítico</v-card-title>
            <v-list density="compact">
              <v-list-item
                  v-for="producto in dashboardStore.dashboardRecepcionista.productosStockCritico"
                  :key="producto.id"
                  :title="producto.nombre"
                  :subtitle="`Stock: ${producto.stockActual} / mín. ${producto.stockMinimo}`"
              />
              <v-list-item v-if="!dashboardStore.dashboardRecepcionista.productosStockCritico.length">
                <p class="text-medium-emphasis">Sin productos en stock crítico.</p>
              </v-list-item>
            </v-list>
          </v-card>
        </v-col>
        <v-col cols="12" md="6">
          <v-card to="/habitaciones-pendientes" link>
            <v-card-title>Habitaciones con deuda</v-card-title>
            <v-card-text>
              <p class="text-h4">{{ ventasStore.habitacionesPendientes.length }}</p>
              <p class="text-body-2">Total pendiente: S/ {{ totalPendienteHabitaciones.toFixed(2) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <template v-else-if="esAdministrador && dashboardStore.dashboardAdministrador">
      <v-row>
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <p class="text-medium-emphasis">Ventas hoy</p>
              <p class="text-h5">{{ dashboardStore.dashboardAdministrador.cantidadVentasHoy }}</p>
              <p class="text-body-2">S/ {{ dashboardStore.dashboardAdministrador.totalVentasHoy.toFixed(2) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <p class="text-medium-emphasis">Ventas del mes</p>
              <p class="text-h5">{{ dashboardStore.dashboardAdministrador.cantidadVentasMes }}</p>
              <p class="text-body-2">S/ {{ dashboardStore.dashboardAdministrador.totalVentasMes.toFixed(2) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="3">
          <v-card to="/habitaciones-pendientes" link>
            <v-card-text class="text-center">
              <p class="text-medium-emphasis">Habitaciones con deuda</p>
              <p class="text-h5">{{ ventasStore.habitacionesPendientes.length }}</p>
              <p class="text-body-2">S/ {{ totalPendienteHabitaciones.toFixed(2) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <p class="text-medium-emphasis">Usuarios activos</p>
              <p class="text-h5">{{ dashboardStore.dashboardAdministrador.usuariosActivos }}</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-row class="mt-2">
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Productos más vendidos</v-card-title>
            <v-card-text>
              <VueApexCharts
                  v-if="dashboardStore.dashboardAdministrador.topProductosMasVendidos.length"
                  type="bar"
                  height="260"
                  :options="opcionesGraficoTopProductos"
                  :series="seriesTopProductos"
              />
              <p v-else class="text-medium-emphasis">Sin datos de ventas todavía.</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Productos con stock crítico</v-card-title>
            <v-list density="compact">
              <v-list-item
                  v-for="producto in dashboardStore.dashboardAdministrador.productosStockCritico"
                  :key="producto.id"
                  :title="producto.nombre"
                  :subtitle="`Stock: ${producto.stockActual} / mín. ${producto.stockMinimo}`"
              />
              <v-list-item v-if="!dashboardStore.dashboardAdministrador.productosStockCritico.length">
                <p class="text-medium-emphasis">Sin productos en stock crítico.</p>
              </v-list-item>
            </v-list>
          </v-card>
        </v-col>
      </v-row>

      <v-row class="mt-2">
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Productos con menor rotación</v-card-title>
            <v-card-subtitle>Candidatos para el combo de la semana</v-card-subtitle>
            <v-list density="compact">
              <v-list-item
                  v-for="producto in reportesStore.productosRanking"
                  :key="producto.productoId"
                  :title="producto.nombreProducto"
                  :subtitle="`${producto.cantidadVendida} vendidas · S/ ${producto.totalVendido.toFixed(2)}`"
              />
              <v-list-item v-if="!reportesStore.productosRanking.length">
                <p class="text-medium-emphasis">Sin datos suficientes todavía.</p>
              </v-list-item>
            </v-list>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>