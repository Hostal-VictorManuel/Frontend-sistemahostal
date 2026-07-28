<script setup lang="ts">
import { ref } from 'vue';
import useReportesStore from '@/reportes/application/reportes.store';

const reportesStore = useReportesStore();

const desde = ref('');
const hasta = ref('');
const cantidadMovimientos = ref(15);

const headersPagoMixto = [
  { title: 'N° Venta', key: 'numeroVenta' },
  { title: 'Métodos de pago usados', key: 'cantidadMetodosPago' },
  { title: 'Total', key: 'total' },
];

const coloresPorModulo: Record<string, string> = {
  Ventas: 'blue',
  Inventario: 'orange',
  Identidad: 'grey',
  Catalogo: 'green',
  Turnos: 'purple',
};

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleString('es-PE');
}

function buscarPagoMixto() {
  reportesStore.cargarVentasPagoMixto(desde.value || undefined, hasta.value || undefined);
}

function buscarMovimientos() {
  reportesStore.cargarUltimosMovimientos(cantidadMovimientos.value);
}

buscarPagoMixto();
buscarMovimientos();
</script>

<template>
  <v-container fluid>
    <v-alert v-if="reportesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ reportesStore.error }}
    </v-alert>

    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Ventas con pago mixto</v-card-title>
          <v-card-text>
            <v-row class="mb-2" align="center">
              <v-col cols="6">
                <v-text-field v-model="desde" type="date" label="Desde (opcional)" density="comfortable" hide-details clearable />
              </v-col>
              <v-col cols="6">
                <v-text-field v-model="hasta" type="date" label="Hasta (opcional)" density="comfortable" hide-details clearable />
              </v-col>
            </v-row>
            <v-btn size="small" color="primary" class="mb-2" @click="buscarPagoMixto">Buscar</v-btn>
            <v-data-table
                :headers="headersPagoMixto"
                :items="reportesStore.ventasPagoMixto"
                :loading="reportesStore.cargando"
                item-value="ventaId"
                density="compact"
            >
              <template #item.total="{ item }">S/ {{ item.total.toFixed(2) }}</template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            Actividad reciente
            <div style="width: 100px">
              <v-text-field
                  v-model.number="cantidadMovimientos"
                  type="number"
                  density="compact"
                  hide-details
                  @change="buscarMovimientos"
              />
            </div>
          </v-card-title>
          <v-list density="compact">
            <v-list-item
                v-for="movimiento in reportesStore.ultimosMovimientos"
                :key="movimiento.id"
                :title="movimiento.detalle"
                :subtitle="`${movimiento.nombreUsuario} · ${formatearFecha(movimiento.fechaHora)}`"
            >
              <template #prepend>
                <v-chip :color="coloresPorModulo[movimiento.modulo] ?? 'default'" size="x-small">{{ movimiento.modulo }}</v-chip>
              </template>
            </v-list-item>
            <v-list-item v-if="!reportesStore.ultimosMovimientos.length">
              <p class="text-medium-emphasis">Sin actividad registrada.</p>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>