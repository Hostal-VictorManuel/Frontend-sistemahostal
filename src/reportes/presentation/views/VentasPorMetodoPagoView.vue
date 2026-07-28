<script setup lang="ts">
import { computed, ref } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import useReportesStore from '@/reportes/application/reportes.store';
import type { ApexOptions } from 'apexcharts';
const reportesStore = useReportesStore();

const desde = ref('');
const hasta = ref('');

const totalGeneral = computed(() => reportesStore.ventasPorMetodoPago.reduce((acc, v) => acc + v.total, 0));

const etiquetas = computed(() => reportesStore.ventasPorMetodoPago.map((v) => v.nombreMetodoDePago));
const serieMontos = computed(() => reportesStore.ventasPorMetodoPago.map((v) => v.total));

const opcionesGrafico = computed<ApexOptions>(() => ({
  labels: etiquetas.value,
  legend: { position: 'bottom' },
  dataLabels: {
    formatter: (val: number) => `${val.toFixed(1)}%`,
  },
}));

function buscar() {
  reportesStore.cargarVentasPorMetodoPago(desde.value || undefined, hasta.value || undefined);
}

function limpiarFiltro() {
  desde.value = '';
  hasta.value = '';
  buscar();
}

buscar();
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="6" md="3">
        <v-text-field v-model="desde" type="date" label="Desde (opcional)" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="3">
        <v-text-field v-model="hasta" type="date" label="Hasta (opcional)" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="3" class="d-flex" style="gap: 8px">
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
        <v-btn variant="text" @click="limpiarFiltro">Ver histórico completo</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="reportesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ reportesStore.error }}
    </v-alert>

    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Distribución por método de pago</v-card-title>
          <v-card-text>
            <VueApexCharts
                v-if="reportesStore.ventasPorMetodoPago.length"
                type="donut"
                height="300"
                :options="opcionesGrafico"
                :series="serieMontos"
            />
            <p v-else class="text-medium-emphasis">Sin ventas registradas en el rango seleccionado.</p>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Detalle</v-card-title>
          <v-list>
            <v-list-item
                v-for="metodo in reportesStore.ventasPorMetodoPago"
                :key="metodo.metodoDePagoId"
                :title="metodo.nombreMetodoDePago"
            >
              <template #append>
                <div class="text-right">
                  <div>S/ {{ metodo.total.toFixed(2) }}</div>
                  <div class="text-caption text-medium-emphasis">
                    {{ totalGeneral ? ((metodo.total / totalGeneral) * 100).toFixed(1) : '0' }}%
                  </div>
                </div>
              </template>
            </v-list-item>
          </v-list>
          <v-divider />
          <v-card-text class="d-flex justify-space-between text-h6">
            <span>Total</span>
            <span>S/ {{ totalGeneral.toFixed(2) }}</span>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>