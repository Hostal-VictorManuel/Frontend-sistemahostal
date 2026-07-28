<script setup lang="ts">
import { ref } from 'vue';
import useReportesStore from '@/reportes/application/reportes.store';

const reportesStore = useReportesStore();

const pestana = ref<'turnos' | 'recepcionistas'>('turnos');
const desde = ref('');
const hasta = ref('');

const headersTurnos = [
  { title: 'Turno', key: 'turnoId' },
  { title: 'Usuario', key: 'nombreUsuario' },
  { title: 'Inicio', key: 'fechaHoraInicio' },
  { title: 'Fin', key: 'fechaHoraFin' },
  { title: 'Total', key: 'total' },
];

const headersRecepcionistas = [
  { title: 'Usuario', key: 'nombreUsuario' },
  { title: 'Cantidad de ventas', key: 'cantidadVentas' },
  { title: 'Total vendido', key: 'total' },
];

function formatearFecha(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleString('es-PE') : 'En curso';
}

function buscar() {
  if (pestana.value === 'turnos') {
    reportesStore.cargarIngresosPorTurno(desde.value || undefined, hasta.value || undefined);
  } else {
    reportesStore.cargarVentasPorRecepcionista(desde.value || undefined, hasta.value || undefined);
  }
}

buscar();
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="4">
        <v-btn-toggle v-model="pestana" mandatory density="comfortable" @update:model-value="buscar">
          <v-btn value="turnos">Por turno</v-btn>
          <v-btn value="recepcionistas">Por recepcionista</v-btn>
        </v-btn-toggle>
      </v-col>
      <v-col cols="6" md="3">
        <v-text-field v-model="desde" type="date" label="Desde (opcional)" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="3">
        <v-text-field v-model="hasta" type="date" label="Hasta (opcional)" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="2">
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="reportesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ reportesStore.error }}
    </v-alert>

    <v-data-table
        v-if="pestana === 'turnos'"
        :headers="headersTurnos"
        :items="reportesStore.ingresosPorTurno"
        :loading="reportesStore.cargando"
        item-value="turnoId"
    >
      <template #item.fechaHoraInicio="{ item }">{{ formatearFecha(item.fechaHoraInicio) }}</template>
      <template #item.fechaHoraFin="{ item }">{{ formatearFecha(item.fechaHoraFin) }}</template>
      <template #item.total="{ item }">S/ {{ item.total.toFixed(2) }}</template>
    </v-data-table>

    <v-data-table
        v-else
        :headers="headersRecepcionistas"
        :items="reportesStore.ventasPorRecepcionista"
        :loading="reportesStore.cargando"
        item-value="usuarioId"
    >
      <template #item.total="{ item }">S/ {{ item.total.toFixed(2) }}</template>
    </v-data-table>
  </v-container>
</template>