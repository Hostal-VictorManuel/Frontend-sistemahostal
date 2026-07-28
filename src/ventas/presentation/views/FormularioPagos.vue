<script setup lang="ts">
import { computed } from 'vue';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';

export interface FilaPago {
  metodoDePagoId: number | null;
  monto: number | null;
  referenciaPago: string;
}

const props = defineProps<{
  filas: FilaPago[];
  total: number;
}>();

const emit = defineEmits<{
  (e: 'update:filas', value: FilaPago[]): void;
}>();

const metodosDePagoStore = useMetodosDePagoStore();

const totalPagado = computed(() => props.filas.reduce((acc, fila) => acc + (fila.monto || 0), 0));
const diferencia = computed(() => props.total - totalPagado.value);

function agregarFila() {
  emit('update:filas', [...props.filas, { metodoDePagoId: null, monto: null, referenciaPago: '' }]);
}

function quitarFila(index: number) {
  const nuevasFilas = props.filas.filter((_, i) => i !== index);
  emit('update:filas', nuevasFilas);
}

function actualizarFila(index: number, cambios: Partial<FilaPago>) {
  const nuevasFilas = props.filas.map((fila, i) => (i === index ? { ...fila, ...cambios } : fila));
  emit('update:filas', nuevasFilas);
}

defineExpose({ totalPagado, diferencia });
</script>

<template>
  <div>
    <div v-for="(fila, index) in filas" :key="index" class="d-flex align-center mb-2">
      <v-select
          :model-value="fila.metodoDePagoId"
          :items="metodosDePagoStore.metodosDePago.filter((m) => m.estado === 'Activo')"
          item-title="nombre"
          item-value="id"
          label="Método de pago"
          variant="outlined"
          density="comfortable"
          hide-details
          class="mr-2"
          @update:model-value="actualizarFila(index, { metodoDePagoId: $event })"
      />
      <v-text-field
          :model-value="fila.monto"
          type="number"
          step="0.01"
          label="Monto"
          variant="outlined"
          density="comfortable"
          hide-details
          class="mr-2"
          style="max-width: 140px"
          @update:model-value="actualizarFila(index, { monto: Number($event) })"
      />
      <v-btn icon="mdi-delete" variant="text" size="small" :disabled="filas.length === 1" @click="quitarFila(index)" />
    </div>

    <v-btn variant="text" size="small" prepend-icon="mdi-plus" @click="agregarFila">Agregar otro método de pago</v-btn>

    <v-divider class="my-4" />

    <div class="d-flex justify-space-between mb-2">
      <span>Pagado</span>
      <span>S/ {{ totalPagado.toFixed(2) }}</span>
    </div>
    <div class="d-flex justify-space-between mb-4" :class="diferencia > 0 ? 'text-error' : 'text-success'">
      <span>{{ diferencia > 0 ? 'Falta' : 'Vuelto' }}</span>
      <span>S/ {{ Math.abs(diferencia).toFixed(2) }}</span>
    </div>
  </div>
</template>