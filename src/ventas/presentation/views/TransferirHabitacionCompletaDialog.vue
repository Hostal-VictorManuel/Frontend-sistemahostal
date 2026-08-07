<script setup lang="ts">
import { ref, watch } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import type { HabitacionPendiente } from '@/ventas/domain/model/venta.model';

const props = defineProps<{
  modelValue: boolean;
  habitacion: HabitacionPendiente | null;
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
const resultado = ref<number | null>(null);

watch(
    () => props.modelValue,
    (abierto) => {
      if (abierto) {
        numeroHabitacionNueva.value = '';
        motivo.value = '';
        errorLocal.value = '';
        errorNumero.value = '';
        errorMotivo.value = '';
        resultado.value = null;
      }
    }
);

async function confirmar() {
  errorNumero.value = numeroHabitacionNueva.value.trim() ? '' : 'El número de habitación es obligatorio.';
  errorMotivo.value = motivo.value.trim() ? '' : 'El motivo es obligatorio.';
  if (errorNumero.value || errorMotivo.value) return;
  if (!props.habitacion) return;

  errorLocal.value = '';
  try {
    resultado.value = await ventasStore.transferirTodaLaHabitacion(
        props.habitacion.numeroHabitacion,
        numeroHabitacionNueva.value.trim(),
        motivo.value.trim()
    );
    emit('transferida');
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
    <v-card v-if="habitacion">
      <v-card-title>Transferir habitación {{ habitacion.numeroHabitacion }}</v-card-title>

      <v-card-text v-if="resultado !== null" class="text-center py-4">
        <v-icon icon="mdi-check-circle" color="success" size="40" class="mb-2" />
        <p>
          Se transfirieron {{ resultado }} venta(s) de la habitación {{ habitacion.numeroHabitacion }} a la
          habitación {{ numeroHabitacionNueva }}.
        </p>
        <v-btn color="primary" class="mt-4" @click="cerrar">Cerrar</v-btn>
      </v-card-text>

      <v-card-text v-else>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Esto mueve las <strong>{{ habitacion.cantidadVentasPendientes }}</strong> venta(s) pendientes
          (S/ {{ habitacion.totalPendiente.toFixed(2) }}) de esta habitación a la nueva. No se puede deshacer.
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