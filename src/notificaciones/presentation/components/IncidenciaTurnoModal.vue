<script setup lang="ts">
import { computed } from 'vue';
import useNotificacionesStore from '@/notificaciones/application/notificaciones.store';
import { formatearContenidoNotificacion } from '../utils/formatear-contenido-notificacion';

const notificacionesStore = useNotificacionesStore();

const incidencias = computed(() =>
    notificacionesStore.incidenciasPendientes.map((n) => ({
      id: n.id,
      texto: formatearContenidoNotificacion(n.canal, n.contenido),
    }))
);

const abierto = computed(() => incidencias.value.length > 0);

async function marcarLeida(id: number) {
  await notificacionesStore.marcarLeida(id);
}

async function marcarTodasLeidas() {
  for (const incidencia of incidencias.value) {
    await notificacionesStore.marcarLeida(incidencia.id);
  }
}
</script>

<template>
  <v-dialog :model-value="abierto" max-width="480" persistent>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-alert-circle-outline" color="orange" class="mr-2" />
        Incidencia{{ incidencias.length > 1 ? 's' : '' }} de turno
      </v-card-title>
      <v-card-text>
        <v-list lines="two">
          <v-list-item v-for="incidencia in incidencias" :key="incidencia.id" :title="incidencia.texto">
            <template #append>
              <v-btn size="small" variant="text" @click="marcarLeida(incidencia.id)">Marcar leída</v-btn>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn color="primary" @click="marcarTodasLeidas">Marcar todas como leídas</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>