<script setup lang="ts">
import { computed, ref, watch } from 'vue';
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
const paso = ref<'form' | 'confirmar' | 'resultado'>('form');
const resultado = ref<number | null>(null);

const habitacionDestinoConDeuda = computed(() =>
    ventasStore.habitacionesPendientes.find(
        (h) => h.numeroHabitacion.trim() === numeroHabitacionNueva.value.trim()
    ) ?? null
);

watch(
    () => props.modelValue,
    (abierto) => {
      if (abierto) {
        numeroHabitacionNueva.value = '';
        motivo.value = '';
        errorLocal.value = '';
        errorNumero.value = '';
        errorMotivo.value = '';
        paso.value = 'form';
        resultado.value = null;
      }
    }
);

function irAConfirmar() {
  errorNumero.value = numeroHabitacionNueva.value.trim() ? '' : 'El número de habitación es obligatorio.';
  errorMotivo.value = motivo.value.trim() ? '' : 'El motivo es obligatorio.';

  if (!errorNumero.value && props.habitacion && numeroHabitacionNueva.value.trim() === props.habitacion.numeroHabitacion) {
    errorNumero.value = 'La habitación destino no puede ser la misma que la actual.';
  }

  if (errorNumero.value || errorMotivo.value) return;
  paso.value = 'confirmar';
}

function volverAForm() {
  paso.value = 'form';
}

async function confirmarDefinitivo() {
  if (!props.habitacion) return;
  errorLocal.value = '';
  try {
    resultado.value = await ventasStore.transferirTodaLaHabitacion(
        props.habitacion.numeroHabitacion,
        numeroHabitacionNueva.value.trim(),
        motivo.value.trim()
    );
    paso.value = 'resultado';
    emit('transferida');
  } catch (err: any) {
    errorLocal.value = err?.response?.data?.message || 'No se pudo transferir la habitación.';
    paso.value = 'form';
  }
}

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="460" @update:model-value="emit('update:modelValue', $event)">
    <v-card v-if="habitacion">
      <v-card-title>Transferir habitación {{ habitacion.numeroHabitacion }}</v-card-title>

      <v-card-text v-if="paso === 'resultado'" class="text-center py-4">
        <v-icon icon="mdi-check-circle" color="success" size="40" class="mb-2" />
        <p>
          Se transfirieron {{ resultado }} venta(s) de la habitación {{ habitacion.numeroHabitacion }} a la
          habitación {{ numeroHabitacionNueva }}.
        </p>
        <v-btn color="primary" class="mt-4" @click="cerrar">Cerrar</v-btn>
      </v-card-text>

      <v-card-text v-else-if="paso === 'confirmar'" class="py-2">
        <v-icon icon="mdi-alert-circle-outline" color="warning" size="40" class="d-flex mx-auto mb-2" />
        <p class="text-h6 text-center mb-3">
          ¿ESTÁS SEGURO QUE QUIERES TRANSFERIR LA DEUDA<br />
          DE LA HABITACIÓN {{ habitacion.numeroHabitacion }} A LA HABITACIÓN {{ numeroHabitacionNueva }}?
        </p>

        <v-alert v-if="habitacionDestinoConDeuda" type="error" variant="tonal" class="mb-4">
          <p class="text-subtitle-1 font-weight-bold mb-1">
            ATENCIÓN: LA HABITACIÓN {{ numeroHabitacionNueva }} YA TIENE UNA DEUDA PROPIA
          </p>
          <p class="text-h6 mb-0">
            S/ {{ habitacionDestinoConDeuda.totalPendiente.toFixed(2) }}
            ({{ habitacionDestinoConDeuda.cantidadVentasPendientes }} venta(s))
          </p>
          <p class="text-body-2 mt-2">
            Si continúas, la deuda de {{ habitacion.numeroHabitacion }} se sumará a esta — revisá bien que sea
            el huésped correcto antes de confirmar.
          </p>
        </v-alert>

        <p class="text-body-2 text-medium-emphasis mb-4 text-center">
          Motivo: "{{ motivo }}". Esta acción no se puede deshacer.
        </p>

        <v-card-actions class="pl-0 justify-center">
          <v-btn variant="text" @click="volverAForm">Volver a revisar</v-btn>
          <v-btn color="primary" @click="confirmarDefinitivo">Sí, confirmar transferencia</v-btn>
        </v-card-actions>
      </v-card-text>

      <v-card-text v-else>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Esto mueve las <strong>{{ habitacion.cantidadVentasPendientes }}</strong> venta(s) pendientes
          (S/ {{ habitacion.totalPendiente.toFixed(2) }}) de esta habitación a la nueva.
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
          <v-btn color="primary" @click="irAConfirmar">Continuar</v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>