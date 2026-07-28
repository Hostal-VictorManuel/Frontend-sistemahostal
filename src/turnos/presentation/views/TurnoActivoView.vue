<script setup lang="ts">
import { onMounted, ref } from 'vue';
import useTurnosStore from '@/turnos/application/turnos.store';

const turnosStore = useTurnosStore();
const descripcionIncidencia = ref('');
const dialogFinalizarAbierto = ref(false);

function formatearFecha(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleString('es-PE') : '—';
}

async function onIniciar() {
  await turnosStore.iniciar();
}

async function onRegistrarIncidencia() {
  if (!turnosStore.turnoActivo || !descripcionIncidencia.value) return;
  await turnosStore.registrarIncidencia(turnosStore.turnoActivo.id, descripcionIncidencia.value);
  descripcionIncidencia.value = '';
}

async function onFinalizar() {
  if (!turnosStore.turnoActivo) return;
  await turnosStore.finalizar(turnosStore.turnoActivo.id);
  dialogFinalizarAbierto.value = false;
}

onMounted(() => {
  turnosStore.cargarActivo();
});
</script>

<template>
  <v-container fluid>
    <v-alert v-if="turnosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ turnosStore.error }}
    </v-alert>

    <v-card v-if="!turnosStore.turnoActivo" :loading="turnosStore.cargando">
      <v-card-text class="text-center py-8">
        <p class="text-body-1 mb-4">No tenés un turno abierto.</p>
        <v-btn color="primary" size="large" @click="onIniciar">Iniciar turno</v-btn>
      </v-card-text>
    </v-card>

    <template v-else>
      <v-card class="mb-4">
        <v-card-title class="d-flex justify-space-between align-center">
          Turno activo
          <v-btn color="error" variant="tonal" @click="dialogFinalizarAbierto = true">Finalizar turno</v-btn>
        </v-card-title>
        <v-card-text>
          <p><strong>Inicio:</strong> {{ formatearFecha(turnosStore.turnoActivo.fechaHoraInicio) }}</p>        </v-card-text>
      </v-card>

      <v-card>
        <v-card-title>Incidencias del turno</v-card-title>
        <v-card-text>
          <v-form class="d-flex mb-4" @submit.prevent="onRegistrarIncidencia">
            <v-text-field
                v-model="descripcionIncidencia"
                label="Describir incidencia"
                variant="outlined"
                density="comfortable"
                hide-details
                class="mr-2"
            />
            <v-btn color="primary" type="submit">Registrar</v-btn>
          </v-form>

          <v-list v-if="turnosStore.turnoActivo.incidencias.length" lines="two">
            <v-list-item
                v-for="incidencia in turnosStore.turnoActivo.incidencias"
                :key="incidencia.id"
                :title="incidencia.descripcion"
                :subtitle="formatearFecha(incidencia.fechaHora)"
            />
          </v-list>
          <p v-else class="text-medium-emphasis">Sin incidencias registradas todavía.</p>
        </v-card-text>
      </v-card>
    </template>

    <v-dialog v-model="dialogFinalizarAbierto" max-width="400">
      <v-card>
        <v-card-title>Finalizar turno</v-card-title>
        <v-card-text>¿Confirmás que querés cerrar tu turno actual? Esta acción no se puede deshacer.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogFinalizarAbierto = false">Cancelar</v-btn>
          <v-btn color="error" @click="onFinalizar">Finalizar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>