<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import { debounce } from '@/shared/utils/debounce';
import type { Venta } from '@/ventas/domain/model/venta.model';
import { imprimirNotaVenta } from '@/ventas/presentation/utils/imprimir-nota-venta';
import AnularVentaDialog from './AnularVentaDialog.vue';

const ventasStore = useVentasStore();

const filtros = reactive<{ fecha: string; numeroVenta: string; turnoId: number | null }>({
  fecha: '',
  numeroVenta: '',
  turnoId: null,
});

const dialogDetalleAbierto = ref(false);
const detalleSeleccionado = ref<Venta | null>(null);

const dialogAnularAbierto = ref(false);
const ventaParaAnular = ref<Venta | null>(null);

const headers = [
  { title: 'N° Venta', key: 'numeroVenta' },
  { title: 'Inicio', key: 'fechaHoraInicio' },
  { title: 'Habitación', key: 'numeroHabitacion' },
  { title: 'Pagos', key: 'pagos', sortable: false },
  { title: 'Estado', key: 'estado' },
  { title: 'Total', key: 'total' },
  { title: 'Detalle', key: 'acciones', sortable: false },
];

const coloresPorEstado: Record<string, string> = {
  Pagada: 'green',
  Pendiente: 'orange',
  Cancelada: 'grey',
  EnProceso: 'blue',
  Anulada: 'red',
};

const estadosConAnulacionPermitida = ['Pagada', 'Pendiente'];

const subtotalDetalle = computed(() => detalleSeleccionado.value?.lineas.reduce((acc, l) => acc + l.subtotal, 0) ?? 0);
const descuentosDetalle = computed(
    () => detalleSeleccionado.value?.descuentosCombo.reduce((acc, d) => acc + d.monto, 0) ?? 0
);

function resumenPagos(venta: Venta): string {
  if (!venta.pagos.length) return '—';
  return venta.pagos.map((p) => p.nombreMetodoDePago).join(', ');
}

function buscar() {
  ventasStore.listar({
    fecha: filtros.fecha || undefined,
    numeroVenta: filtros.numeroVenta || undefined,
    turnoId: filtros.turnoId || undefined,
  });
}

const buscarDebounced = debounce(buscar, 400);
watch(() => filtros.numeroVenta, buscarDebounced);
watch([() => filtros.fecha, () => filtros.turnoId], buscar);

function formatearFecha(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleString('es-PE') : '—';
}

async function verDetalle(id: number) {
  detalleSeleccionado.value = await ventasStore.obtenerDetalle(id);
  dialogDetalleAbierto.value = true;
}

function abrirAnular(venta: Venta) {
  ventaParaAnular.value = venta;
  dialogAnularAbierto.value = true;
}

function onVentaAnulada() {
  buscar();
  if (detalleSeleccionado.value && ventaParaAnular.value && detalleSeleccionado.value.id === ventaParaAnular.value.id) {
    dialogDetalleAbierto.value = false;
  }
}

onMounted(buscar);
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="4">
        <v-text-field v-model="filtros.fecha" type="date" label="Fecha" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field v-model="filtros.numeroVenta" label="N° de venta" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field v-model.number="filtros.turnoId" type="number" label="ID de turno" density="comfortable" hide-details clearable />
      </v-col>
    </v-row>

    <v-alert v-if="ventasStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ ventasStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="ventasStore.ventas" :loading="ventasStore.cargando" item-value="id">
      <template #item.fechaHoraInicio="{ item }">{{ formatearFecha(item.fechaHoraInicio) }}</template>
      <template #item.numeroHabitacion="{ item }">{{ item.numeroHabitacion ?? '—' }}</template>
      <template #item.pagos="{ item }">{{ resumenPagos(item) }}</template>
      <template #item.numeroVenta="{ item }">
        <span :class="{ 'text-decoration-line-through text-medium-emphasis': item.estado === 'Anulada' }">
          {{ item.numeroVenta }}
        </span>
      </template>
      <template #item.estado="{ item }">
        <v-chip :color="coloresPorEstado[item.estado] ?? 'default'" size="small">{{ item.estado }}</v-chip>
      </template>
      <template #item.total="{ item }">S/ {{ item.total.toFixed(2) }}</template>
      <template #item.acciones="{ item }">
        <v-btn icon="mdi-eye" variant="text" size="small" @click="verDetalle(item.id)">
          <v-icon icon="mdi-eye" />
          <v-tooltip activator="parent" location="top">Ver detalle</v-tooltip>
        </v-btn>
        <v-btn
            v-if="estadosConAnulacionPermitida.includes(item.estado)"
            icon="mdi-cancel"
            variant="text"
            size="small"
            color="error"
            @click="abrirAnular(item)"
        >
          <v-icon icon="mdi-cancel" />
          <v-tooltip activator="parent" location="top">Anular venta</v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <v-dialog v-model="dialogDetalleAbierto" max-width="560">
      <v-card v-if="detalleSeleccionado">
        <v-card-title>
          <span :class="{ 'text-decoration-line-through': detalleSeleccionado.estado === 'Anulada' }">
            Venta {{ detalleSeleccionado.numeroVenta }}
          </span>
        </v-card-title>
        <v-card-text>
          <v-alert v-if="detalleSeleccionado.estado === 'Anulada'" type="error" variant="tonal" density="compact" class="mb-4">
            <p><strong>Anulada</strong> por {{ detalleSeleccionado.nombreUsuarioAnulacion }}</p>
            <p>{{ formatearFecha(detalleSeleccionado.fechaHoraAnulacion) }}</p>
            <p class="mt-1">Motivo: {{ detalleSeleccionado.motivoAnulacion }}</p>
          </v-alert>

          <v-alert v-if="detalleSeleccionado.habitacionAnterior" type="info" variant="tonal" density="compact" class="mb-4">
            <p>
              Transferida desde habitación <strong>{{ detalleSeleccionado.habitacionAnterior }}</strong> por
              {{ detalleSeleccionado.nombreUsuarioTransferencia }}
            </p>
            <p>{{ formatearFecha(detalleSeleccionado.fechaHoraTransferencia) }}</p>
            <p class="mt-1">Motivo: {{ detalleSeleccionado.motivoTransferencia }}</p>
          </v-alert>

          <p><strong>Turno:</strong> #{{ detalleSeleccionado.turnoId }}</p>
          <p><strong>Habitación:</strong> {{ detalleSeleccionado.numeroHabitacion ?? '—' }}</p>
          <p><strong>Estado:</strong> {{ detalleSeleccionado.estado }}</p>
          <p><strong>Inicio:</strong> {{ formatearFecha(detalleSeleccionado.fechaHoraInicio) }}</p>
          <p><strong>Fin:</strong> {{ formatearFecha(detalleSeleccionado.fechaHoraFinalizacion) }}</p>
          <p v-if="detalleSeleccionado.observaciones"><strong>Observaciones:</strong> {{ detalleSeleccionado.observaciones }}</p>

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
          <p class="font-weight-bold mb-2">Pagos</p>
          <v-list v-if="detalleSeleccionado.pagos.length" density="compact">
            <v-list-item
                v-for="pago in detalleSeleccionado.pagos"
                :key="pago.id"
                :title="pago.nombreMetodoDePago"
                :subtitle="pago.referenciaPago ?? undefined"
            >
              <template #append>S/ {{ pago.monto.toFixed(2) }}</template>
            </v-list-item>
          </v-list>
          <p v-else class="text-medium-emphasis">Sin pagos registrados (venta pendiente).</p>

          <v-divider class="my-3" />
          <div class="d-flex justify-space-between">
            <span>Subtotal</span>
            <span>S/ {{ subtotalDetalle.toFixed(2) }}</span>
          </div>
          <div v-if="detalleSeleccionado.descuentosCombo.length" class="mt-1">
            <div
                v-for="descuento in detalleSeleccionado.descuentosCombo"
                :key="descuento.comboId"
                class="d-flex justify-space-between text-success"
            >
              <span>Combo: {{ descuento.nombreCombo }}</span>
              <span>- S/ {{ descuento.monto.toFixed(2) }}</span>
            </div>
          </div>
          <div class="d-flex justify-space-between text-h6 mt-1">
            <span>Total</span>
            <span>S/ {{ detalleSeleccionado.total.toFixed(2) }}</span>
          </div>
          <div v-if="detalleSeleccionado.vueltoEfectivo" class="d-flex justify-space-between text-success">
            <span>Vuelto</span>
            <span>S/ {{ detalleSeleccionado.vueltoEfectivo.toFixed(2) }}</span>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-btn variant="outlined" prepend-icon="mdi-printer" @click="imprimirNotaVenta(detalleSeleccionado)">
            Imprimir nota
          </v-btn>
          <v-btn
              v-if="estadosConAnulacionPermitida.includes(detalleSeleccionado.estado)"
              variant="outlined"
              color="error"
              prepend-icon="mdi-cancel"
              @click="abrirAnular(detalleSeleccionado)"
          >
            Anular
          </v-btn>
          <v-spacer />
          <v-btn variant="text" @click="dialogDetalleAbierto = false">Cerrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <AnularVentaDialog
        v-if="ventaParaAnular"
        v-model="dialogAnularAbierto"
        :venta-id="ventaParaAnular.id"
        :numero-venta="ventaParaAnular.numeroVenta"
        @anulada="onVentaAnulada"
    />
  </v-container>
</template>