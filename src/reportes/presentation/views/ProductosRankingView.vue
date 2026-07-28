<script setup lang="ts">
import { computed, ref } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import useReportesStore from '@/reportes/application/reportes.store';

const reportesStore = useReportesStore();

const orden = ref<'masVendidos' | 'menorRotacion'>('masVendidos');
const desde = ref('');
const hasta = ref('');
const top = ref(5);

const tituloGrafico = computed(() => (orden.value === 'masVendidos' ? 'Productos más vendidos' : 'Productos con menor rotación'));

const categorias = computed(() => reportesStore.productosRanking.map((p) => p.nombreProducto));
const serieCantidades = computed(() => [{ name: 'Cantidad vendida', data: reportesStore.productosRanking.map((p) => p.cantidadVendida) }]);

const opcionesGrafico = computed(() => ({
  chart: { toolbar: { show: false } },
  xaxis: { categories: categorias.value },
  plotOptions: { bar: { borderRadius: 4, horizontal: true } },
  colors: [orden.value === 'masVendidos' ? '#1976D2' : '#F57C00'],
}));

const headers = [
  { title: 'Producto', key: 'nombreProducto' },
  { title: 'Cantidad vendida', key: 'cantidadVendida' },
  { title: 'Total vendido', key: 'totalVendido' },
];

function buscar() {
  reportesStore.cargarProductosRanking(orden.value, desde.value || undefined, hasta.value || undefined, top.value || undefined);
}

buscar();
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="3">
        <v-btn-toggle v-model="orden" mandatory density="comfortable" @update:model-value="buscar">
          <v-btn value="masVendidos">Más vendidos</v-btn>
          <v-btn value="menorRotacion">Menor rotación</v-btn>
        </v-btn-toggle>
      </v-col>
      <v-col cols="6" md="2">
        <v-text-field v-model="desde" type="date" label="Desde (opcional)" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="2">
        <v-text-field v-model="hasta" type="date" label="Hasta (opcional)" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="2">
        <v-text-field v-model.number="top" type="number" label="Top" density="comfortable" hide-details />
      </v-col>
      <v-col cols="6" md="3">
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="reportesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ reportesStore.error }}
    </v-alert>

    <v-card class="mb-4">
      <v-card-title>{{ tituloGrafico }}</v-card-title>
      <v-card-text>
        <VueApexCharts
            v-if="reportesStore.productosRanking.length"
            type="bar"
            height="280"
            :options="opcionesGrafico"
            :series="serieCantidades"
        />
        <p v-else class="text-medium-emphasis">Sin datos en el rango seleccionado.</p>
      </v-card-text>
    </v-card>

    <v-data-table :headers="headers" :items="reportesStore.productosRanking" :loading="reportesStore.cargando" item-value="productoId">
      <template #item.totalVendido="{ item }">S/ {{ item.totalVendido.toFixed(2) }}</template>
    </v-data-table>
  </v-container>
</template>