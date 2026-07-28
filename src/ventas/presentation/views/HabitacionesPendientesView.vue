<script setup lang="ts">
import { onMounted, ref } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';
import type { Venta, HabitacionPendiente } from '@/ventas/domain/model/venta.model';
import FormularioPagos, { type FilaPago } from './FormularioPagos.vue';

const ventasStore = useVentasStore();
const metodosDePagoStore = useMetodosDePagoStore();

const dialogDetalleAbierto = ref(false);
const habitacionSeleccionada = ref<HabitacionPendiente | null>(null);

const dialogPagoAbierto = ref(false);
const ventaAPagar = ref<Venta | null>(null);
const filasPago = ref<FilaPago[]>([{ metodoDePagoId: null, monto: null, referenciaPago: '' }]);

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

onMounted(() => {
  ventasStore.listarHabitacionesPendientes();
});
</script>

<template>
  <v-container fluid>
    <v-alert v-if="ventasStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ ventasStore.error }}
    </v-alert>

    <v-row v-if="!ventasStore.cargando && ventasStore.habitacionesPendientes.length === 0">
      <v-col cols="12" class="text-center text-medium-emphasis py-8">
        No hay habitaciones con consumos pendientes de pago.
      </v-col>
    </v-row>

    <v-row>
      <v-col v-for="habitacion in ventasStore.habitacionesPendientes" :key="habitacion.numeroHabitacion" cols="12" md="6" lg="4">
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
          <v-card-actions>
            <v-spacer />
            <v-btn color="primary" @click="abrirDetalle(habitacion)">Ver detalle</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialogDetalleAbierto" max-width="560">
      <v-card v-if="habitacionSeleccionada">
        <v-card-title>Consumos pendientes — Habitación {{ habitacionSeleccionada.numeroHabitacion }}</v-card-title>
        <v-card-text>
          <v-list v-if="ventasStore.consumosHabitacion.length" lines="three">
            <v-list-item
                v-for="venta in ventasStore.consumosHabitacion"
                :key="venta.id"
                :title="`Venta ${venta.numeroVenta}`"
                :subtitle="formatearFecha(venta.fechaHoraInicio)"
            >
              <template #append>
                <div class="text-right">
                  <div class="mb-1">S/ {{ venta.total.toFixed(2) }}</div>
                  <v-btn size="small" color="primary" @click="abrirPago(venta)">Cobrar</v-btn>
                </div>
              </template>
            </v-list-item>
          </v-list>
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
  </v-container>
</template>