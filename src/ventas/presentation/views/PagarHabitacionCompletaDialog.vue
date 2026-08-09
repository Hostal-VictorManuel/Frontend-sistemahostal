<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';
import type { HabitacionPendiente } from '@/ventas/domain/model/venta.model';
import FormularioPagos, { type FilaPago } from './FormularioPagos.vue';

const props = defineProps<{
  modelValue: boolean;
  habitacion: HabitacionPendiente | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'pagada'): void;
}>();

const ventasStore = useVentasStore();
const metodosDePagoStore = useMetodosDePagoStore();
const filasPago = ref<FilaPago[]>([{ metodoDePagoId: null, monto: null, referenciaPago: '' }]);
const paso = ref<'elegir' | 'confirmar' | 'resultado'>('elegir');
const errorLocal = ref('');
const resultado = ref<{ cantidad: number; total: number } | null>(null);

const totalPagado = computed(() => filasPago.value.reduce((acc, f) => acc + (f.monto || 0), 0));
const diferencia = computed(() => (props.habitacion?.totalPendiente ?? 0) - totalPagado.value);

watch(
    () => props.modelValue,
    (abierto) => {
      if (abierto && props.habitacion) {
        filasPago.value = [{ metodoDePagoId: null, monto: props.habitacion.totalPendiente, referenciaPago: '' }];
        paso.value = 'elegir';
        errorLocal.value = '';
        resultado.value = null;
        if (metodosDePagoStore.metodosDePago.length === 0) {
          metodosDePagoStore.listar();
        }
      }
    }
);

function irAConfirmar() {
  if (Math.abs(diferencia.value) > 0.01) return;
  paso.value = 'confirmar';
}

function volverAElegir() {
  paso.value = 'elegir';
}

async function confirmarPagoDefinitivo() {
  if (!props.habitacion) return;
  errorLocal.value = '';
  try {
    const pagos = filasPago.value
        .filter((f) => f.metodoDePagoId && f.monto)
        .map((f) => ({
          metodoDePagoId: f.metodoDePagoId as number,
          monto: f.monto as number,
          referenciaPago: f.referenciaPago || undefined,
        }));
    resultado.value = await ventasStore.pagarTodaLaHabitacion(props.habitacion.numeroHabitacion, pagos);
    paso.value = 'resultado';
    emit('pagada');
  } catch (err: any) {
    errorLocal.value = err?.response?.data?.message || 'No se pudo pagar la deuda completa.';
    paso.value = 'elegir';
  }
}

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="440" @update:model-value="emit('update:modelValue', $event)">
    <v-card v-if="habitacion">
      <v-card-title>Pagar todo — Habitación {{ habitacion.numeroHabitacion }}</v-card-title>

      <v-card-text v-if="paso === 'resultado' && resultado" class="text-center py-4">
        <v-icon icon="mdi-check-circle" color="success" size="40" class="mb-2" />
        <p>Se pagaron {{ resultado.cantidad }} venta(s) por un total de S/ {{ resultado.total.toFixed(2) }}.</p>
        <v-btn color="primary" class="mt-4" @click="cerrar">Cerrar</v-btn>
      </v-card-text>

      <v-card-text v-else-if="paso === 'confirmar'" class="text-center py-2">
        <v-icon icon="mdi-alert-circle-outline" color="warning" size="40" class="mb-2" />
        <p class="text-body-1 mb-2">
          ¿Confirmás pagar <strong>S/ {{ habitacion.totalPendiente.toFixed(2) }}</strong> de la habitación
          {{ habitacion.numeroHabitacion }}?
        </p>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Esta acción marca todas sus ventas pendientes como pagadas y no se puede deshacer.
        </p>
        <v-card-actions class="pl-0 justify-center">
          <v-btn variant="text" @click="volverAElegir">Volver</v-btn>
          <v-btn color="primary" @click="confirmarPagoDefinitivo">
            Sí, pagar S/ {{ habitacion.totalPendiente.toFixed(2) }}
          </v-btn>
        </v-card-actions>
      </v-card-text>

      <v-card-text v-else>
        <p class="text-body-2 mb-4">
          Total consumido en esta habitación:
          <strong class="text-h6">S/ {{ habitacion.totalPendiente.toFixed(2) }}</strong>
          ({{ habitacion.cantidadVentasPendientes }} venta(s)).
        </p>
        <v-alert v-if="errorLocal" type="error" variant="tonal" density="compact" class="mb-4">
          {{ errorLocal }}
        </v-alert>

        <FormularioPagos :filas="filasPago" :total="habitacion.totalPendiente" @update:filas="filasPago = $event" />

        <v-card-actions class="pl-0 mt-2">
          <v-spacer />
          <v-btn variant="text" @click="cerrar">Cancelar</v-btn>
          <v-btn color="primary" :disabled="Math.abs(diferencia) > 0.01" @click="irAConfirmar">Continuar</v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>