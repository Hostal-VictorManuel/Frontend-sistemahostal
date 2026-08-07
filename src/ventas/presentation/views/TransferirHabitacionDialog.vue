<script setup lang="ts">
import { ref, watch } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';

const props = defineProps<{
  modelValue: boolean;
  ventaId: number | null;
  numeroVenta: string;
  numeroHabitacionActual: string | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'transferida'): void;
}>();

const ventasStore = useVentasStore();
const numeroHabitacionNueva = ref('');
const motivo = ref('');
const errorLocal = ref('');
const errorNumero = ref('');
const errorMotivo = ref('');

watch(
    () => props.modelValue,
    (abierto) => {
      if (abierto) {
        numeroHabitacionNueva.value = '';
        motivo.value = '';
        errorLocal.value = '';
        errorNumero.value = '';
        errorMotivo.value = '';
      }
    }
);

async function confirmar() {
  errorNumero.value = numeroHabitacionNueva.value.trim() ? '' : 'El número de habitación es obligatorio.';
  errorMotivo.value = motivo.value.trim() ? '' : 'El motivo es obligatorio.';
  if (errorNumero.value || errorMotivo.value) return;
  if (!props.ventaId) return;

  errorLocal.value = '';
  try {
    await ventasStore.transferirHabitacion(props.ventaId, numeroHabitacionNueva.value.trim(), motivo.value.trim());
    emit('transferida');
    emit('update:modelValue', false);
  } catch (err: any) {
    errorLocal.value = err?.response?.data?.message || 'No se pudo transferir la habitación.';
  }
}

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="440" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>Transferir habitación — venta {{ numeroVenta }}</v-card-title>
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Habitación actual: <strong>{{ numeroHabitacionActual ?? '—' }}</strong>. Esta acción no se puede deshacer.
        </p>
        <v-alert v-if="errorLocal" type="error" variant="tonal" density="compact" class="mb-4">
          {{ errorLocal }}
        </v-alert>
        <v-text-field
            v-model="numeroHabitacionNueva"
            :error-messages="errorNumero ? [errorNumero] : []"
            label="Número de habitación nueva"
            variant="outlined"
            density="comfortable"
            autofocus
            @update:model-value="errorNumero = ''"
        />
        <v-textarea
            v-model="motivo"
            :error-messages="errorMotivo ? [errorMotivo] : []"
            label="Motivo de la transferencia"
            variant="outlined"
            density="comfortable"
            rows="3"
            @update:model-value="errorMotivo = ''"
        />
        <v-card-actions class="pl-0">
          <v-spacer />
          <v-btn variant="text" @click="cerrar">Cancelar</v-btn>
          <v-btn color="primary" @click="confirmar">Confirmar transferencia</v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>