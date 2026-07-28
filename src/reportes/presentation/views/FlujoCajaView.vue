<script setup lang="ts">
import { computed, ref } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import useReportesStore from '@/reportes/application/reportes.store';
import type { ApexOptions } from 'apexcharts';

const reportesStore = useReportesStore();

const ahora = new Date();
const anio = ref(ahora.getFullYear());
const mes = ref(ahora.getMonth() + 1);

const meses = [
  { title: 'Enero', value: 1 },
  { title: 'Febrero', value: 2 },
  { title: 'Marzo', value: 3 },
  { title: 'Abril', value: 4 },
  { title: 'Mayo', value: 5 },
  { title: 'Junio', value: 6 },
  { title: 'Julio', value: 7 },
  { title: 'Agosto', value: 8 },
  { title: 'Septiembre', value: 9 },
  { title: 'Octubre', value: 10 },
  { title: 'Noviembre', value: 11 },
  { title: 'Diciembre', value: 12 },
];

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
}

const categorias = computed(() => reportesStore.flujoCaja?.ingresosPorDia.map((i) => formatearFecha(i.fecha)) ?? []);
const serieIngresos = computed(() => [
  { name: 'Ingresos', data: reportesStore.flujoCaja?.ingresosPorDia.map((i) => i.total) ?? [] },
]);

const opcionesGrafico = computed<ApexOptions>(() => ({
  chart: { toolbar: { show: false } },
  xaxis: { categories: categorias.value },
  colors: ['#2E7D32'],
  stroke: { curve: 'smooth' },
  dataLabels: { enabled: false },
}));

function buscar() {
  reportesStore.cargarFlujoCaja(anio.value, mes.value);
}

buscar();
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="6" md="3">
        <v-select v-model="mes" :items="meses" label="Mes" density="comfortable" hide-details />
      </v-col>
      <v-col cols="6" md="3">
        <v-text-field v-model.number="anio" type="number" label="Año" density="comfortable" hide-details />
      </v-col>
      <v-col cols="12" md="3">
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="reportesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ reportesStore.error }}
    </v-alert>

    <v-card v-if="reportesStore.flujoCaja" class="mb-4">
      <v-card-text class="text-center">
        <p class="text-medium-emphasis">Total de ingresos del mes</p>
        <p class="text-h4">S/ {{ reportesStore.flujoCaja.totalIngresos.toFixed(2) }}</p>
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title>Ingresos por día</v-card-title>
      <v-card-text>
        <VueApexCharts
            v-if="reportesStore.flujoCaja?.ingresosPorDia.length"
            type="line"
            height="280"
            :options="opcionesGrafico"
            :series="serieIngresos"
        />
        <p v-else class="text-medium-emphasis">Sin ingresos registrados en este mes.</p>
      </v-card-text>
    </v-card>
  </v-container>
</template>