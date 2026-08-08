<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';
import useAuthStore from '@/identidad/application/auth.store';
import type { Venta, TrabajadorConDeuda } from '@/ventas/domain/model/venta.model';
import FormularioPagos, { type FilaPago } from './FormularioPagos.vue';

const ventasStore = useVentasStore();
const metodosDePagoStore = useMetodosDePagoStore();
const authStore = useAuthStore();

const esAdministrador = authStore.usuario?.rol === 'Administrador';

const trabajadoresOrdenados = computed(() =>
    [...ventasStore.trabajadoresConDeuda].sort((a, b) =>
        a.nombreTrabajador.localeCompare(b.nombreTrabajador, 'es', { sensitivity: 'base' })
    )
);

const dialogDetalleAbierto = ref(false);
const trabajadorSeleccionado = ref<TrabajadorConDeuda | null>(null);

const dialogPagoAbierto = ref(false);
const ventaAPagar = ref<Venta | null>(null);
const filasPago = ref<FilaPago[]>([{ metodoDePagoId: null, monto: null, referenciaPago: '' }]);

const dialogPagoTotalAbierto = ref(false);
const trabajadorParaPagoTotal = ref<TrabajadorConDeuda | null>(null);
const metodoDePagoTotalId = ref<number | null>(null);
const resultadoPagoTotal = ref<number | null>(null);

const dialogCerrarAbierto = ref(false);
const metodoDePagoId = ref<number | null>(null);
const resultadoCierre = ref<number | null>(null);

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleString('es-PE');
}

async function abrirDetalle(trabajador: TrabajadorConDeuda) {
  trabajadorSeleccionado.value = trabajador;
  await ventasStore.cargarConsumosTrabajador(trabajador.trabajadorId);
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
  await ventasStore.marcarTrabajadorPagada(ventaAPagar.value.id, pagos);
  dialogPagoAbierto.value = false;

  await ventasStore.listarTrabajadoresConDeuda();

  if (ventasStore.consumosTrabajador.length === 0) {
    dialogDetalleAbierto.value = false;
  }
}

function abrirPagoTotal(trabajador: TrabajadorConDeuda) {
  trabajadorParaPagoTotal.value = trabajador;
  metodoDePagoTotalId.value = null;
  resultadoPagoTotal.value = null;
  if (metodosDePagoStore.metodosDePago.length === 0) {
    metodosDePagoStore.listar();
  }
  dialogPagoTotalAbierto.value = true;
}

async function confirmarPagoTotal() {
  if (!trabajadorParaPagoTotal.value || !metodoDePagoTotalId.value) return;
  resultadoPagoTotal.value = await ventasStore.marcarDeudaTrabajadorPagada(
      trabajadorParaPagoTotal.value.trabajadorId,
      metodoDePagoTotalId.value
  );
}

function abrirCierre() {
  metodoDePagoId.value = null;
  resultadoCierre.value = null;
  if (metodosDePagoStore.metodosDePago.length === 0) {
    metodosDePagoStore.listar();
  }
  dialogCerrarAbierto.value = true;
}

async function confirmarCierre() {
  if (!metodoDePagoId.value) return;
  resultadoCierre.value = await ventasStore.cerrarMesTrabajadores(metodoDePagoId.value);
}

onMounted(() => {
  ventasStore.listarTrabajadoresConDeuda();
});
</script>

<template>
  <v-container fluid>
    <v-row v-if="esAdministrador" class="mb-2" justify="end">
      <v-col cols="auto">
        <v-btn color="primary" :disabled="!trabajadoresOrdenados.length" @click="abrirCierre">
          Cerrar mes (descuento de planilla)
        </v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="ventasStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ ventasStore.error }}
    </v-alert>

    <v-row v-if="!ventasStore.cargando && !trabajadoresOrdenados.length">
      <v-col cols="12" class="text-center text-medium-emphasis py-8">
        No hay trabajadores con consumos pendientes.
      </v-col>
    </v-row>

    <v-row>
      <v-col v-for="trabajador in trabajadoresOrdenados" :key="trabajador.trabajadorId" cols="12" md="6" lg="4">
        <v-card>
          <v-card-title>{{ trabajador.nombreTrabajador }}</v-card-title>
          <v-card-subtitle>{{ trabajador.cantidadVentasPendientes }} venta(s) sin descontar</v-card-subtitle>
          <v-card-text>
            <div class="d-flex justify-space-between text-h6">
              <span>Total</span>
              <span>S/ {{ trabajador.totalPendiente.toFixed(2) }}</span>
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn variant="text" size="small" @click="abrirDetalle(trabajador)">Ver detalle</v-btn>
            <v-spacer />
            <v-btn color="primary" size="small" @click="abrirPagoTotal(trabajador)">Pagar toda la deuda</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialogDetalleAbierto" max-width="600">
      <v-card v-if="trabajadorSeleccionado">
        <v-card-title>Consumos pendientes — {{ trabajadorSeleccionado.nombreTrabajador }}</v-card-title>
        <v-card-text>
          <v-expansion-panels v-if="ventasStore.consumosTrabajador.length" variant="accordion">
            <v-expansion-panel v-for="venta in ventasStore.consumosTrabajador" :key="venta.id">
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
                <div class="text-right mt-2">
                  <v-btn size="small" color="primary" @click="abrirPago(venta)">Cobrar esta venta</v-btn>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
          <p v-else class="text-medium-emphasis text-center py-4">Ya no quedan consumos pendientes de este trabajador.</p>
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

    <v-dialog v-model="dialogPagoTotalAbierto" max-width="420">
      <v-card v-if="trabajadorParaPagoTotal">
        <v-card-title>Pagar toda la deuda — {{ trabajadorParaPagoTotal.nombreTrabajador }}</v-card-title>
        <v-card-text v-if="resultadoPagoTotal !== null" class="text-center py-4">
          <v-icon icon="mdi-check-circle" color="success" size="40" class="mb-2" />
          <p>Se marcaron {{ resultadoPagoTotal }} venta(s) como pagadas.</p>
          <v-btn color="primary" class="mt-4" @click="dialogPagoTotalAbierto = false">Cerrar</v-btn>
        </v-card-text>
        <v-card-text v-else>
          <p class="text-body-2 mb-4">
            Total pendiente: <strong>S/ {{ trabajadorParaPagoTotal.totalPendiente.toFixed(2) }}</strong>
            ({{ trabajadorParaPagoTotal.cantidadVentasPendientes }} venta(s)). Esto marca todas sus ventas pendientes
            como pagadas de una vez.
          </p>
          <v-select
              v-model="metodoDePagoTotalId"
              :items="metodosDePagoStore.metodosDePago.filter((m) => m.estado === 'Activo')"
              item-title="nombre"
              item-value="id"
              label="Método de pago"
              variant="outlined"
              density="comfortable"
          />
          <v-card-actions class="pl-0">
            <v-spacer />
            <v-btn variant="text" @click="dialogPagoTotalAbierto = false">Cancelar</v-btn>
            <v-btn color="primary" :disabled="!metodoDePagoTotalId" @click="confirmarPagoTotal">Confirmar pago</v-btn>
          </v-card-actions>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogCerrarAbierto" max-width="420">
      <v-card>
        <v-card-title>Cerrar mes de trabajadores</v-card-title>
        <v-card-text v-if="resultadoCierre !== null" class="text-center py-4">
          <v-icon icon="mdi-check-circle" color="success" size="40" class="mb-2" />
          <p>Se marcaron {{ resultadoCierre }} venta(s) como pagadas.</p>
          <v-btn color="primary" class="mt-4" @click="dialogCerrarAbierto = false">Cerrar</v-btn>
        </v-card-text>
        <v-card-text v-else>
          <p class="text-body-2 mb-4">
            Esto marca <strong>todas</strong> las ventas pendientes de <strong>todos los trabajadores</strong> como
            pagadas, con el método de pago seleccionado (ej. "Descuento de Planilla"). No se puede deshacer — usalo
            solo para el cierre mensual masivo, no para pagos individuales (para eso usá "Pagar toda la deuda" en la
            tarjeta de cada trabajador).
          </p>
          <v-select
              v-model="metodoDePagoId"
              :items="metodosDePagoStore.metodosDePago.filter((m) => m.estado === 'Activo')"
              item-title="nombre"
              item-value="id"
              label="Método de pago"
              variant="outlined"
              density="comfortable"
          />
          <v-card-actions class="pl-0">
            <v-spacer />
            <v-btn variant="text" @click="dialogCerrarAbierto = false">Cancelar</v-btn>
            <v-btn color="primary" :disabled="!metodoDePagoId" @click="confirmarCierre">Confirmar cierre</v-btn>
          </v-card-actions>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>