<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';
import type { Venta, HabitacionPendiente } from '@/ventas/domain/model/venta.model';
import FormularioPagos, { type FilaPago } from './FormularioPagos.vue';
import TransferirHabitacionCompletaDialog from './TransferirHabitacionCompletaDialog.vue';
import PagarHabitacionCompletaDialog from './PagarHabitacionCompletaDialog.vue';

const ventasStore = useVentasStore();
const metodosDePagoStore = useMetodosDePagoStore();

const habitacionesOrdenadas = computed(() =>
    [...ventasStore.habitacionesPendientes].sort((a, b) =>
        a.numeroHabitacion.localeCompare(b.numeroHabitacion, undefined, { numeric: true, sensitivity: 'base' })
    )
);

const dialogDetalleAbierto = ref(false);
const habitacionSeleccionada = ref<HabitacionPendiente | null>(null);

const dialogPagoAbierto = ref(false);
const ventaAPagar = ref<Venta | null>(null);
const filasPago = ref<FilaPago[]>([{ metodoDePagoId: null, monto: null, referenciaPago: '' }]);

const dialogTransferirAbierto = ref(false);
const habitacionParaTransferir = ref<HabitacionPendiente | null>(null);

const dialogPagarTodoAbierto = ref(false);
const habitacionParaPagarTodo = ref<HabitacionPendiente | null>(null);

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleString('es-PE');
}

async function abrirDetalle(habitacion: HabitacionPendiente) {
  habitacionSeleccionada.value = habitacion;
  await ventasStore.cargarConsumosHabitacion(habitacion.numeroHabitacion);
  dialogDetalleAbierto.value = true;
}

function abrirPago(venta: Venta) {
  ventaAPagar.value = venta;
  filasPago.value = [{ metodoDePagoId: null, monto: venta.total, referenciaPago: '' }];
  if (metodosDePagoStore.metodosDePago.length === 0) {
    metodosDePagoStore.listar();
  }
  dialogPagoAbierto.value = true;
}

async function confirmarPago() {
  if (!ventaAPagar.value) return;
  const pagos = filasPago.value
      .filter((f) => f.metodoDePagoId && f.monto)
      .map((f) => ({
        metodoDePagoId: f.metodoDePagoId as number,
        monto: f.monto as number,
        referenciaPago: f.referenciaPago || undefined,
      }));
  await ventasStore.marcarHabitacionPagada(ventaAPagar.value.id, pagos);
  dialogPagoAbierto.value = false;

  await ventasStore.listarHabitacionesPendientes();

  if (ventasStore.consumosHabitacion.length === 0) {
    dialogDetalleAbierto.value = false;
  }
}

function abrirTransferir(habitacion: HabitacionPendiente) {
  habitacionParaTransferir.value = habitacion;
  dialogTransferirAbierto.value = true;
}

function onHabitacionTransferida() {
  dialogDetalleAbierto.value = false;
}

function abrirPagarTodo(habitacion: HabitacionPendiente) {
  habitacionParaPagarTodo.value = habitacion;
  dialogPagarTodoAbierto.value = true;
}

function onHabitacionPagadaCompleta() {
  dialogDetalleAbierto.value = false;
}

onMounted(() => {
  ventasStore.listarHabitacionesPendientes();
});
</script>

<template>
  <v-container fluid>
    <v-alert v-if="ventasStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ ventasStore.error }}
    </v-alert>

    <v-row v-if="!ventasStore.cargando && !habitacionesOrdenadas.length">
      <v-col cols="12" class="text-center text-medium-emphasis py-8">
        No hay habitaciones con consumos pendientes de pago.
      </v-col>
    </v-row>

    <v-row>
      <v-col v-for="habitacion in habitacionesOrdenadas" :key="habitacion.numeroHabitacion" cols="12" md="6" lg="4">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            Habitación {{ habitacion.numeroHabitacion }}
            <v-chip color="orange" size="small">Pendiente</v-chip>
          </v-card-title>
          <v-card-subtitle>{{ habitacion.cantidadVentasPendientes }} venta(s) sin pagar</v-card-subtitle>
          <v-card-text>
            <div class="d-flex justify-space-between text-h6">
              <span>Total</span>
              <span>S/ {{ habitacion.totalPendiente.toFixed(2) }}</span>
            </div>
          </v-card-text>
          <v-card-actions class="flex-wrap" style="gap: 4px">
            <v-btn variant="text" size="small" prepend-icon="mdi-bed-clock" @click="abrirTransferir(habitacion)">
              Transferir
            </v-btn>
            <v-spacer />
            <v-btn variant="outlined" size="small" @click="abrirDetalle(habitacion)">Ver detalle</v-btn>
            <v-btn color="primary" size="small" @click="abrirPagarTodo(habitacion)">Pagar todo</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialogDetalleAbierto" max-width="600">
      <v-card v-if="habitacionSeleccionada">
        <v-card-title>Consumos pendientes — Habitación {{ habitacionSeleccionada.numeroHabitacion }}</v-card-title>
        <v-card-text>
          <v-expansion-panels v-if="ventasStore.consumosHabitacion.length" variant="accordion">
            <v-expansion-panel v-for="venta in ventasStore.consumosHabitacion" :key="venta.id">
              <v-expansion-panel-title>
                <div class="d-flex justify-space-between align-center" style="width: 100%">
                  <div>
                    <div>Venta {{ venta.numeroVenta }}</div>
                    <div class="text-caption text-medium-emphasis">{{ formatearFecha(venta.fechaHoraInicio) }}</div>
                  </div>
                  <div class="text-right mr-4">S/ {{ venta.total.toFixed(2) }}</div>
                </div>
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-list density="compact">
                  <v-list-item
                      v-for="linea in venta.lineas"
                      :key="linea.id"
                      :title="`${linea.cantidad} × ${linea.nombreProducto}`"
                      :subtitle="`S/ ${linea.precioUnitario.toFixed(2)} c/u`"
                  >
                    <template #append>S/ {{ linea.subtotal.toFixed(2) }}</template>
                  </v-list-item>
                </v-list>
                <div class="d-flex justify-end mt-2">
                  <v-btn size="small" color="primary" @click="abrirPago(venta)">Cobrar</v-btn>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
          <p v-else class="text-medium-emphasis text-center py-4">Ya no quedan consumos pendientes en esta habitación.</p>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogDetalleAbierto = false">Cerrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogPagoAbierto" max-width="480">
      <v-card v-if="ventaAPagar">
        <v-card-title>Cobrar venta {{ ventaAPagar.numeroVenta }}</v-card-title>
        <v-card-text>
          <FormularioPagos :filas="filasPago" :total="ventaAPagar.total" @update:filas="filasPago = $event" />
          <v-card-actions class="pl-0 mt-2">
            <v-spacer />
            <v-btn variant="text" @click="dialogPagoAbierto = false">Cancelar</v-btn>
            <v-btn color="primary" @click="confirmarPago">Confirmar pago</v-btn>
          </v-card-actions>
        </v-card-text>
      </v-card>
    </v-dialog>

    <TransferirHabitacionCompletaDialog
        v-if="habitacionParaTransferir"
        v-model="dialogTransferirAbierto"
        :habitacion="habitacionParaTransferir"
        @transferida="onHabitacionTransferida"
    />

    <PagarHabitacionCompletaDialog
        v-if="habitacionParaPagarTodo"
        v-model="dialogPagarTodoAbierto"
        :habitacion="habitacionParaPagarTodo"
        @pagada="onHabitacionPagadaCompleta"
    />
  </v-container>
</template>