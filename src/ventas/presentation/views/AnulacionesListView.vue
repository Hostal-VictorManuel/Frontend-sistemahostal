<script setup lang="ts">
import { onMounted, ref } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import type { Venta } from '@/ventas/domain/model/venta.model';

const ventasStore = useVentasStore();

const dialogDetalleAbierto = ref(false);
const detalleSeleccionado = ref<Venta | null>(null);

const headers = [
  { title: 'N° Venta', key: 'numeroVenta' },
  { title: 'Total', key: 'total' },
  { title: 'Anulada por', key: 'nombreUsuarioAnulacion' },
  { title: 'Fecha de anulación', key: 'fechaHoraAnulacion' },
  { title: 'Motivo', key: 'motivoAnulacion' },
  { title: 'Detalle', key: 'acciones', sortable: false },
];

function formatearFecha(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleString('es-PE') : '—';
}

async function verDetalle(id: number) {
  detalleSeleccionado.value = await ventasStore.obtenerDetalle(id);
  dialogDetalleAbierto.value = true;
}

onMounted(() => {
  ventasStore.listar({ estado: 'Anulada' });
});
</script>

<template>
  <v-container fluid>
    <v-alert v-if="ventasStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ ventasStore.error }}
    </v-alert>

    <v-row v-if="!ventasStore.cargando && !ventasStore.ventas.length">
      <v-col cols="12" class="text-center text-medium-emphasis py-8">
        No hay ventas anuladas registradas.
      </v-col>
    </v-row>

    <v-data-table :headers="headers" :items="ventasStore.ventas" :loading="ventasStore.cargando" item-value="id">
      <template #item.total="{ item }">S/ {{ item.total.toFixed(2) }}</template>
      <template #item.fechaHoraAnulacion="{ item }">{{ formatearFecha(item.fechaHoraAnulacion) }}</template>
      <template #item.acciones="{ item }">
        <v-btn icon="mdi-eye" variant="text" size="small" @click="verDetalle(item.id)">
          <v-icon icon="mdi-eye" />
          <v-tooltip activator="parent" location="top">Ver detalle</v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <v-dialog v-model="dialogDetalleAbierto" max-width="560">
      <v-card v-if="detalleSeleccionado">
        <v-card-title class="text-decoration-line-through">Venta {{ detalleSeleccionado.numeroVenta }}</v-card-title>
        <v-card-text>
          <v-alert type="error" variant="tonal" density="compact" class="mb-4">
            <p><strong>Anulada</strong> por {{ detalleSeleccionado.nombreUsuarioAnulacion }}</p>
            <p>{{ formatearFecha(detalleSeleccionado.fechaHoraAnulacion) }}</p>
            <p class="mt-1">Motivo: {{ detalleSeleccionado.motivoAnulacion }}</p>
          </v-alert>

          <p><strong>Turno:</strong> #{{ detalleSeleccionado.turnoId }}</p>
          <p><strong>Habitación:</strong> {{ detalleSeleccionado.numeroHabitacion ?? '—' }}</p>
          <p><strong>Inicio:</strong> {{ formatearFecha(detalleSeleccionado.fechaHoraInicio) }}</p>

          <v-divider class="my-3" />
          <p class="font-weight-bold mb-2">Productos</p>
          <v-list density="compact">
            <v-list-item
                v-for="linea in detalleSeleccionado.lineas"
                :key="linea.id"
                :title="`${linea.cantidad} × ${linea.nombreProducto}`"
                :subtitle="`S/ ${linea.precioUnitario.toFixed(2)} c/u`"
            >
              <template #append>S/ {{ linea.subtotal.toFixed(2) }}</template>
            </v-list-item>
          </v-list>

          <v-divider class="my-3" />
          <div class="d-flex justify-space-between text-h6">
            <span>Total</span>
            <span>S/ {{ detalleSeleccionado.total.toFixed(2) }}</span>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogDetalleAbierto = false">Cerrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>