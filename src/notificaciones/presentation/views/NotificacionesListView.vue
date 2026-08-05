<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import useNotificacionesStore from '@/notificaciones/application/notificaciones.store';
import { formatearContenidoNotificacion, iconoPorCanal, colorPorCanal, etiquetaCanal } from '../utils/formatear-contenido-notificacion';

const notificacionesStore = useNotificacionesStore();
const filtroEstado = ref<'NoLeida' | 'Leida' | null>(null);

function buscar() {
  notificacionesStore.listar(filtroEstado.value ?? undefined);
}

watch(filtroEstado, buscar);

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleString('es-PE');
}

async function marcarLeida(id: number) {
  await notificacionesStore.marcarLeida(id);
}

onMounted(buscar);
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="4">
        <v-select
            v-model="filtroEstado"
            :items="['NoLeida', 'Leida']"
            label="Estado"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
    </v-row>

    <v-alert v-if="notificacionesStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ notificacionesStore.error }}
    </v-alert>

    <v-row v-if="!notificacionesStore.cargando && !notificacionesStore.notificaciones.length">
      <v-col cols="12" class="text-center text-medium-emphasis py-8">
        Sin notificaciones por el momento.
      </v-col>
    </v-row>

    <v-card v-for="notificacion in notificacionesStore.notificaciones" :key="notificacion.id" class="mb-3">
      <v-card-title class="d-flex justify-space-between align-center">
        <span class="d-flex align-center">
          <v-icon :icon="iconoPorCanal(notificacion.canal)" :color="colorPorCanal(notificacion.canal)" class="mr-2" />
          {{ etiquetaCanal(notificacion.canal) }}
        </span>
        <v-chip :color="notificacion.estado === 'NoLeida' ? 'orange' : 'grey'" size="small">
          {{ notificacion.estado === 'NoLeida' ? 'No leída' : 'Leída' }}
        </v-chip>
      </v-card-title>
      <v-card-subtitle>{{ formatearFecha(notificacion.fechaRecepcion) }}</v-card-subtitle>
      <v-card-text style="white-space: pre-wrap">
        {{ formatearContenidoNotificacion(notificacion.canal, notificacion.contenido) }}
      </v-card-text>
      <v-card-actions v-if="notificacion.estado === 'NoLeida'">
        <v-spacer />
        <v-btn variant="text" color="primary" @click="marcarLeida(notificacion.id)">Marcar como leída</v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>