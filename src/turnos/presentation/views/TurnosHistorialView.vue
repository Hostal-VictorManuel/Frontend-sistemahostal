<script setup lang="ts">
import { onMounted, ref } from 'vue';
import useTurnosStore from '@/turnos/application/turnos.store';
import type { TurnoDetalle } from '@/turnos/domain/model/turno.model';

const turnosStore = useTurnosStore();
const dialogDetalleAbierto = ref(false);
const detalleSeleccionado = ref<TurnoDetalle | null>(null);

const headers = [
  { title: 'Usuario', key: 'nombreUsuario' },
  { title: 'Inicio', key: 'fechaHoraInicio' },
  { title: 'Fin', key: 'fechaHoraFin' },
  { title: 'Estado', key: 'estado' },
  { title: 'Detalle', key: 'acciones', sortable: false },
];

function formatearFecha(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleString('es-PE') : '—';
}

async function verDetalle(id: number) {
  detalleSeleccionado.value = await turnosStore.obtenerDetalle(id);
  dialogDetalleAbierto.value = true;
}

onMounted(() => {
  turnosStore.listarHistorial();
});
</script>

<template>
  <v-container fluid>
    <v-alert v-if="turnosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ turnosStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="turnosStore.turnos" :loading="turnosStore.cargando" item-value="id">
      <template #item.fechaHoraInicio="{ item }">{{ formatearFecha(item.fechaHoraInicio) }}</template>
      <template #item.fechaHoraFin="{ item }">{{ formatearFecha(item.fechaHoraFin) }}</template>
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activo' ? 'green' : 'grey'" size="small">{{ item.estado }}</v-chip>
      </template>
      <template #item.acciones="{ item }">
        <v-btn icon="mdi-eye" variant="text" size="small" @click="verDetalle(item.id)">
          <v-icon icon="mdi-eye" />
          <v-tooltip activator="parent" location="top">Ver detalle</v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <v-dialog v-model="dialogDetalleAbierto" max-width="500">
      <v-card v-if="detalleSeleccionado">
        <v-card-title>Turno de {{ detalleSeleccionado.nombreUsuario }}</v-card-title>
        <v-card-text>
          <p><strong>Inicio:</strong> {{ formatearFecha(detalleSeleccionado.fechaHoraInicio) }}</p>
          <p><strong>Fin:</strong> {{ formatearFecha(detalleSeleccionado.fechaHoraFin) }}</p>
          <v-divider class="my-3" />
          <p class="font-weight-bold mb-2">Incidencias</p>
          <v-list v-if="detalleSeleccionado.incidencias.length" lines="two">
            <v-list-item
                v-for="incidencia in detalleSeleccionado.incidencias"
                :key="incidencia.id"
                :title="incidencia.descripcion"
                :subtitle="formatearFecha(incidencia.fechaHora)"
            />
          </v-list>
          <p v-else class="text-medium-emphasis">Sin incidencias.</p>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogDetalleAbierto = false">Cerrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>