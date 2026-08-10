<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import useVentaActivaStore from '@/ventas/application/venta-activa.store';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';
import type { Venta } from '@/ventas/domain/model/venta.model';
import FormularioPagos, { type FilaPago } from './FormularioPagos.vue';
import { imprimirNotaVenta } from '@/ventas/presentation/utils/imprimir-nota-venta';

const props = defineProps<{
  modelValue: boolean;
  venta: Venta;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'finalizada'): void;
}>();

const ventaActivaStore = useVentaActivaStore();
const metodosDePagoStore = useMetodosDePagoStore();
const ventaFinalizadaCompleta = ref<Venta | null>(null);

const filasPago = ref<FilaPago[]>([{ metodoDePagoId: null, monto: null, referenciaPago: '' }]);
const cargarAHabitacion = ref(false);
const cargarATrabajador = ref(false);
const ventaFinalizadaInfo = ref<{ numeroVenta: string; vuelto: number | null } | null>(null);

const subtotal = computed(() => props.venta.lineas.reduce((acc, l) => acc + l.subtotal, 0));
const totalDescuentos = computed(() => props.venta.descuentosCombo.reduce((acc, d) => acc + d.monto, 0));

const totalPagado = computed(() => filasPago.value.reduce((acc, fila) => acc + (fila.monto || 0), 0));
const diferencia = computed(() => props.venta.total - totalPagado.value);
const cargandoAlgo = computed(() => cargarAHabitacion.value || cargarATrabajador.value);
const puedeFinalizar = computed(
    () =>
        (!cargandoAlgo.value && diferencia.value <= 0) ||
        (cargarAHabitacion.value && !!props.venta.numeroHabitacion) ||
        (cargarATrabajador.value && !!props.venta.trabajadorId)
);

watch(
    () => props.modelValue,
    (abierto) => {
      if (!abierto) return;
      if (metodosDePagoStore.metodosDePago.length === 0) {
        metodosDePagoStore.listar();
      }
      filasPago.value = [{ metodoDePagoId: null, monto: props.venta.total, referenciaPago: '' }];
      cargarAHabitacion.value = false;
      cargarATrabajador.value = false;
      ventaFinalizadaInfo.value = null;
      ventaFinalizadaCompleta.value = null;
    },
    { immediate: true }
);

watch(cargarAHabitacion, (valor) => {
  if (valor) cargarATrabajador.value = false;
});
watch(cargarATrabajador, (valor) => {
  if (valor) cargarAHabitacion.value = false;
});

async function onFinalizar() {
  const pagos = cargandoAlgo.value
      ? []
      : filasPago.value
          .filter((f) => f.metodoDePagoId && f.monto)
          .map((f) => ({
            metodoDePagoId: f.metodoDePagoId as number,
            monto: f.monto as number,
            referenciaPago: f.referenciaPago || undefined,
          }));

  const ventaFinalizada = await ventaActivaStore.finalizar(pagos, cargarAHabitacion.value, cargarATrabajador.value);
  if (ventaFinalizada) {
    ventaFinalizadaInfo.value = { numeroVenta: ventaFinalizada.numeroVenta, vuelto: ventaFinalizada.vueltoEfectivo };
    ventaFinalizadaCompleta.value = ventaFinalizada;
  }
  emit('finalizada');
}

function onImprimir() {
  if (ventaFinalizadaCompleta.value) {
    imprimirNotaVenta(ventaFinalizadaCompleta.value);
  }
}

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="520" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>Finalizar venta {{ venta.numeroVenta }}</v-card-title>

      <v-card-text v-if="ventaFinalizadaInfo" class="text-center py-6">
        <v-icon icon="mdi-check-circle" color="success" size="48" class="mb-2" />
        <p class="text-h6">Venta {{ ventaFinalizadaInfo.numeroVenta }} finalizada</p>
        <p v-if="ventaFinalizadaInfo.vuelto !== null" class="text-h5 mt-2">
          Vuelto: S/ {{ ventaFinalizadaInfo.vuelto.toFixed(2) }}
        </p>
        <div class="mt-4">
          <v-btn variant="outlined" prepend-icon="mdi-printer" class="mr-2" @click="onImprimir">Imprimir nota</v-btn>
          <v-btn color="primary" @click="cerrar">Cerrar</v-btn>
        </div>
      </v-card-text>

      <v-card-text v-else>
        <div class="d-flex justify-space-between">
          <span>Subtotal</span>
          <span>S/ {{ subtotal.toFixed(2) }}</span>
        </div>
        <div v-if="totalDescuentos > 0" class="d-flex justify-space-between text-success">
          <span>Descuento por combo</span>
          <span>- S/ {{ totalDescuentos.toFixed(2) }}</span>
        </div>
        <p class="text-h6 mt-1 mb-4">Total a pagar: S/ {{ venta.total.toFixed(2) }}</p>

        <template v-if="venta.numeroHabitacion || venta.trabajadorId">
          <v-checkbox
              v-if="venta.numeroHabitacion"
              v-model="cargarAHabitacion"
              :label="`Cargar el saldo pendiente a la habitación ${venta.numeroHabitacion}`"
              density="comfortable"
              hide-details
          />
          <v-checkbox
              v-if="venta.trabajadorId"
              v-model="cargarATrabajador"
              label="Cargar a cuenta del trabajador (descuento de planilla)"
              density="comfortable"
              hide-details
              class="mb-2"
          />
        </template>

        <template v-if="!cargandoAlgo">
          <FormularioPagos :filas="filasPago" :total="venta.total" @update:filas="filasPago = $event" />
        </template>
        <v-alert v-else type="info" variant="tonal" density="compact" class="mb-4">
          La venta quedará <strong>Pendiente</strong>, sin registrar ningún pago ahora — se cobra después.
        </v-alert>

        <v-card-actions class="pl-0 mt-4">
          <v-spacer />
          <v-btn variant="text" @click="cerrar">Cancelar</v-btn>
          <v-btn color="primary" :disabled="!puedeFinalizar" @click="onFinalizar">Confirmar</v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>