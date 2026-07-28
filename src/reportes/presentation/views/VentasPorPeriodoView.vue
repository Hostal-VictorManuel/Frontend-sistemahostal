<script setup lang="ts">
import { computed, ref } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import useReportesStore from '@/reportes/application/reportes.store';

const reportesStore = useReportesStore();

const hoy = new Date().toISOString().slice(0, 10);
const haceUnaSemana = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const desde = ref(haceUnaSemana);
const hasta = ref(hoy);

const headers = [
  { title: 'Fecha', key: 'fecha' },
  { title: 'Cantidad de ventas', key: 'cantidadVentas' },
  { title: 'Total', key: 'total' },
];

const totalGeneral = computed(() => reportesStore.ventasPorPeriodo.reduce((acc, v) => acc + v.total, 0));
const cantidadGeneral = computed(() => reportesStore.ventasPorPeriodo.reduce((acc, v) => acc + v.cantidadVentas, 0));

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const categorias = computed(() => reportesStore.ventasPorPeriodo.map((v) => formatearFecha(v.fecha)));
const serieTotales = computed(() => [{ name: 'Total vendido', data: reportesStore.ventasPorPeriodo.map((v) => v.total) }]);

const opcionesGrafico = computed(() => ({
  chart: { toolbar: { show: false } },
  xaxis: { categories: categorias.value },
  colors: ['#1976D2'],
  dataLabels: { enabled: false },
}));

function buscar() {
  if (!desde.value || !hasta.value) return;
  reportesStore.cargarVentasPorPeriodo(desde.value, hasta.value);
}

buscar();
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="6" md="3">
        <v-text-field v-model="desde" type="date" label="Desde" density="comfortable" hide-details />
      </v-col>
      <v-col cols="6" md="3">
        <v-text-field v-model="hasta" type="date" label="Hasta" density="comfortable" hide-details />
      </v-col>
      <v-col cols="12" md="3">
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="reportesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ reportesStore.error }}
    </v-alert>

    <v-row class="mb-2">
      <v-col cols="6" md="3">
        <v-card>
          <v-card-text class="text-center">
            <p class="text-medium-emphasis">Ventas en el período</p>
            <p class="text-h5">{{ cantidadGeneral }}</p>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" md="3">
        <v-card>
          <v-card-text class="text-center">
            <p class="text-medium-emphasis">Total vendido</p>
            <p class="text-h5">S/ {{ totalGeneral.toFixed(2) }}</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mb-4">
      <v-card-title>Ventas por día</v-card-title>
      <v-card-text>
        <VueApexCharts
            v-if="reportesStore.ventasPorPeriodo.length"
            type="bar"
            height="280"
            :options="opcionesGrafico"
            :series="serieTotales"
        />
        <p v-else class="text-medium-emphasis">Sin ventas en el rango seleccionado.</p>
      </v-card-text>
    </v-card>

    <v-data-table :headers="headers" :items="reportesStore.ventasPorPeriodo" :loading="reportesStore.cargando" item-value="fecha">
      <template #item.fecha="{ item }">{{ formatearFecha(item.fecha) }}</template>
      <template #item.total="{ item }">S/ {{ item.total.toFixed(2) }}</template>
    </v-data-table>
  </v-container>
</template>