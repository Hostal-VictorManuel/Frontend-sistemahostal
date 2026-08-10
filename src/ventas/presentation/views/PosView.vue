<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import useVentaActivaStore from '@/ventas/application/venta-activa.store';
import useTurnosStore from '@/turnos/application/turnos.store';
import useProductosStore from '@/catalogo/application/productos.store';
import useTrabajadoresStore from '@/trabajadores/application/trabajadores.store';
import { debounce } from '@/shared/utils/debounce';
import FinalizarVentaDialog from '@/ventas/presentation/views/FinalizarVentaDialog.vue';
import ComboSugeridoModal from '@/ventas/presentation/views/ComboSugeridoModal.vue';
import type { Venta } from '@/ventas/domain/model/venta.model';

const ventaActivaStore = useVentaActivaStore();
const turnosStore = useTurnosStore();
const productosStore = useProductosStore();
const trabajadoresStore = useTrabajadoresStore();

const tipoReferencia = ref<'ninguna' | 'habitacion' | 'trabajador'>('ninguna');
const numeroHabitacionInicio = ref('');
const trabajadorIdInicio = ref<number | null>(null);

const busqueda = ref('');
const inputBusquedaRef = ref<HTMLInputElement | null>(null);
const observacionesLocal = ref('');
const dialogFinalizarAbierto = ref(false);
const dialogCancelarAbierto = ref(false);
const ventaEnDialogoFinalizar = ref<Venta | null>(null);

const subtotalVenta = computed(() => ventaActivaStore.venta?.lineas.reduce((acc, l) => acc + l.subtotal, 0) ?? 0);

function buscarProductos() {
  productosStore.listar({ texto: busqueda.value || undefined, estado: 'Activo' });
}
const buscarDebounced = debounce(buscarProductos, 300);
watch(busqueda, buscarDebounced);

watch(tipoReferencia, (valor) => {
  if (valor !== 'trabajador') return;
  if (trabajadoresStore.trabajadores.length === 0) {
    trabajadoresStore.listar();
  }
});

async function onIniciarVenta() {
  if (!turnosStore.turnoActivo) return;
  await ventaActivaStore.iniciar(turnosStore.turnoActivo.id, {
    numeroHabitacion: tipoReferencia.value === 'habitacion' ? numeroHabitacionInicio.value || undefined : undefined,
    trabajadorId: tipoReferencia.value === 'trabajador' ? trabajadorIdInicio.value ?? undefined : undefined,
  });
  numeroHabitacionInicio.value = '';
  trabajadorIdInicio.value = null;
  tipoReferencia.value = 'ninguna';
}

async function agregarProducto(productoId: number) {
  await ventaActivaStore.agregarProducto(productoId, 1);
}

async function enfocarBusqueda() {
  await nextTick();
  inputBusquedaRef.value?.focus();
}

async function onBusquedaEnter() {
  if (!busqueda.value) return;

  await productosStore.listar({ texto: busqueda.value, estado: 'Activo' });

  const [unicoProducto] = productosStore.productos;
  if (productosStore.productos.length === 1 && unicoProducto) {
    await agregarProducto(unicoProducto.id);
    busqueda.value = '';
    await enfocarBusqueda();
  }
}

async function cambiarCantidad(lineaId: number, nuevaCantidad: number) {
  if (nuevaCantidad < 1) return;
  await ventaActivaStore.editarLinea(lineaId, nuevaCantidad);
}

async function quitarLinea(lineaId: number) {
  await ventaActivaStore.eliminarLinea(lineaId);
}

async function quitarCombo(comboId: number) {
  await ventaActivaStore.quitarCombo(comboId);
}

async function guardarObservaciones() {
  await ventaActivaStore.actualizarObservaciones(observacionesLocal.value);
}

async function onCancelarVenta() {
  await ventaActivaStore.cancelar();
  dialogCancelarAbierto.value = false;
}

function abrirDialogoFinalizar() {
  ventaEnDialogoFinalizar.value = ventaActivaStore.venta;
  dialogFinalizarAbierto.value = true;
}

function onVentaFinalizada() {
  // vacío a propósito — el diálogo se queda abierto mostrando el vuelto
  // y el botón de imprimir; se cierra solo cuando el usuario toca "Cerrar"
}

function onDialogFinalizarCerrado(abierto: boolean) {
  dialogFinalizarAbierto.value = abierto;
  if (!abierto) {
    ventaEnDialogoFinalizar.value = null;
  }
}

watch(
    () => ventaActivaStore.venta?.observaciones,
    (obs) => {
      observacionesLocal.value = obs ?? '';
    }
);

onMounted(() => {
  turnosStore.cargarActivo();
  buscarProductos();
});
</script>

<template>
  <v-container fluid>
    <v-alert v-if="ventaActivaStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ ventaActivaStore.error }}
    </v-alert>

    <v-card v-if="!turnosStore.turnoActivo">
      <v-card-text class="text-center py-8">
        <p class="text-body-1 mb-4">Necesitás un turno abierto para usar el punto de venta.</p>
        <v-btn color="primary" to="/mi-turno">Ir a Mi Turno</v-btn>
      </v-card-text>
    </v-card>

    <v-card v-else-if="!ventaActivaStore.venta">
      <v-card-title>Iniciar venta</v-card-title>
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-3">¿A qué se carga esta venta?</p>
        <v-btn-toggle v-model="tipoReferencia" mandatory density="comfortable" color="primary" class="mb-4" divided>
          <v-btn value="ninguna" prepend-icon="mdi-cash-register">Directa</v-btn>
          <v-btn value="habitacion" prepend-icon="mdi-bed-outline">Habitación</v-btn>
          <v-btn value="trabajador" prepend-icon="mdi-account-hard-hat-outline">Trabajador</v-btn>
        </v-btn-toggle>

        <v-row v-if="tipoReferencia !== 'ninguna'" class="mb-2">
          <v-col cols="12" sm="6">
            <v-text-field
                v-if="tipoReferencia === 'habitacion'"
                v-model="numeroHabitacionInicio"
                label="N° de habitación"
                variant="outlined"
                density="comfortable"
                hide-details
                autofocus
            />
            <v-select
                v-if="tipoReferencia === 'trabajador'"
                v-model="trabajadorIdInicio"
                :items="trabajadoresStore.trabajadores.filter((t) => t.estado === 'Activo')"
                item-title="nombre"
                item-value="id"
                label="Trabajador"
                variant="outlined"
                density="comfortable"
                hide-details
                autofocus
            />
          </v-col>
        </v-row>

        <v-btn
            color="primary"
            size="large"
            block
            class="mt-2"
            :loading="ventaActivaStore.cargando"
            :disabled="
            (tipoReferencia === 'habitacion' && !numeroHabitacionInicio) ||
            (tipoReferencia === 'trabajador' && !trabajadorIdInicio)
          "
            @click="onIniciarVenta"
        >
          Iniciar venta
        </v-btn>
      </v-card-text>
    </v-card>

    <v-row v-else>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Buscar producto</v-card-title>
          <v-card-text>
            <v-text-field
                ref="inputBusquedaRef"
                v-model="busqueda"
                label="Nombre o código de barras"
                hint="Escaneá con el lector o escribí para buscar"
                persistent-hint
                variant="outlined"
                density="comfortable"
                autofocus
                clearable
                @keydown.enter.prevent="onBusquedaEnter"
            />
            <v-list>
              <v-list-item
                  v-for="producto in productosStore.productos"
                  :key="producto.id"
                  :title="producto.nombre"
                  :subtitle="`${producto.codigoBarras} · S/ ${producto.precio.toFixed(2)} · stock ${producto.stockActual}`"
                  @click="agregarProducto(producto.id)"
              >
                <template #append>
                  <v-btn icon="mdi-plus" variant="text" size="small" />
                </template>
              </v-list-item>
            </v-list>
            <p
                v-if="!productosStore.cargando && busqueda && productosStore.productos.length === 0"
                class="text-medium-emphasis mt-2"
            >
              Sin resultados para "{{ busqueda }}".
            </p>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            Venta {{ ventaActivaStore.venta.numeroVenta }}
            <v-chip size="small">{{ ventaActivaStore.venta.estado }}</v-chip>
          </v-card-title>
          <v-card-text>
            <v-list v-if="ventaActivaStore.venta.lineas.length" lines="two">
              <v-list-item
                  v-for="linea in ventaActivaStore.venta.lineas"
                  :key="linea.id"
                  :title="linea.nombreProducto"
                  :subtitle="`S/ ${linea.precioUnitario.toFixed(2)} c/u · Subtotal: S/ ${linea.subtotal.toFixed(2)}`"
              >
                <template #append>
                  <div class="d-flex align-center">
                    <v-btn icon="mdi-minus" variant="text" size="small" @click="cambiarCantidad(linea.id, linea.cantidad - 1)" />
                    <span class="mx-2">{{ linea.cantidad }}</span>
                    <v-btn icon="mdi-plus" variant="text" size="small" @click="cambiarCantidad(linea.id, linea.cantidad + 1)" />
                    <v-btn icon="mdi-delete" variant="text" size="small" color="error" @click="quitarLinea(linea.id)" />
                  </div>
                </template>
              </v-list-item>
            </v-list>
            <p v-else class="text-medium-emphasis">El carrito está vacío — buscá o escaneá un producto.</p>

            <v-text-field
                v-model="observacionesLocal"
                label="Observaciones"
                variant="outlined"
                density="comfortable"
                class="mt-4"
                @blur="guardarObservaciones"
            />

            <v-divider class="my-4" />
            <div class="d-flex justify-space-between">
              <span>Subtotal</span>
              <span>S/ {{ subtotalVenta.toFixed(2) }}</span>
            </div>
            <div
                v-for="descuento in ventaActivaStore.venta.descuentosCombo"
                :key="descuento.comboId"
                class="d-flex justify-space-between text-success mt-1"
            >
              <span class="d-flex align-center">
                Combo: {{ descuento.nombreCombo }}
                <v-btn icon="mdi-close" variant="text" size="x-small" class="ml-1" @click="quitarCombo(descuento.comboId)" />
              </span>
              <span>- S/ {{ descuento.monto.toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-space-between text-h6 mt-2">
              <span>Total</span>
              <span>S/ {{ ventaActivaStore.venta.total.toFixed(2) }}</span>
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn variant="text" color="error" @click="dialogCancelarAbierto = true">Cancelar venta</v-btn>
            <v-spacer />
            <v-btn color="primary" :disabled="!ventaActivaStore.venta.lineas.length" @click="abrirDialogoFinalizar">
              Finalizar venta
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialogCancelarAbierto" max-width="400">
      <v-card>
        <v-card-title>Cancelar venta</v-card-title>
        <v-card-text>¿Seguro que querés cancelar esta venta? Se perderán los productos agregados.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogCancelarAbierto = false">No, volver</v-btn>
          <v-btn color="error" @click="onCancelarVenta">Sí, cancelar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <FinalizarVentaDialog
        v-if="ventaEnDialogoFinalizar"
        :model-value="dialogFinalizarAbierto"
        :venta="ventaEnDialogoFinalizar"
        @update:model-value="onDialogFinalizarCerrado"
        @finalizada="onVentaFinalizada"
    />

    <ComboSugeridoModal />
  </v-container>
</template>