<script setup lang="ts">
import { ref } from 'vue';
import useProductosStore from '@/catalogo/application/productos.store';
import { debounce } from '@/shared/utils/debounce';
import type { ProductoResumen } from '@/catalogo/domain/model/producto.model';

const productosStore = useProductosStore();

const busqueda = ref('');
const productoSeleccionado = ref<ProductoResumen | null>(null);
const cantidad = ref<number | null>(null);
const confirmacion = ref<{ nombreProducto: string; cantidad: number; stockNuevo: number } | null>(null);
const inputBusquedaRef = ref<HTMLInputElement | null>(null);

function buscar() {
  if (!busqueda.value) {
    productosStore.productos.length = 0;
    return;
  }
  productosStore.listar({ texto: busqueda.value, estado: 'Activo' });
}
const buscarDebounced = debounce(buscar, 300);

function onBusquedaChange(valor: string) {
  busqueda.value = valor;
  confirmacion.value = null;
  buscarDebounced();
}

function onBusquedaEnter() {
  // el lector de código de barras manda Enter automático al terminar de escanear
  const [unicoProducto] = productosStore.productos;
  if (productosStore.productos.length === 1 && unicoProducto) {
    seleccionarProducto(unicoProducto);
  }
}

function seleccionarProducto(producto: ProductoResumen) {
  productoSeleccionado.value = producto;
  cantidad.value = null;
  busqueda.value = '';
  productosStore.productos.length = 0;
}

function cancelarSeleccion() {
  productoSeleccionado.value = null;
  cantidad.value = null;
}

async function confirmarIngreso() {
  if (!productoSeleccionado.value || !cantidad.value) return;
  const producto = productoSeleccionado.value;
  await productosStore.ingresoStock(producto.id, cantidad.value);

  confirmacion.value = {
    nombreProducto: producto.nombre,
    cantidad: cantidad.value,
    stockNuevo: producto.stockActual + cantidad.value,
  };

  productoSeleccionado.value = null;
  cantidad.value = null;
  inputBusquedaRef.value?.focus();
}
</script>

<template>
  <v-container fluid class="d-flex justify-center">
    <div style="max-width: 480px; width: 100%">
      <h1 class="text-h5 mb-4 text-center">Reposición Rápida</h1>

      <v-alert v-if="productosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
        {{ productosStore.error }}
      </v-alert>

      <v-alert v-if="confirmacion" type="success" variant="tonal" class="mb-4" closable @click:close="confirmacion = null">
        <strong>{{ confirmacion.nombreProducto }}</strong>: se agregaron {{ confirmacion.cantidad }} unidades.
        Stock actualizado: {{ confirmacion.stockNuevo }}.
      </v-alert>

      <template v-if="!productoSeleccionado">
        <v-text-field
            ref="inputBusquedaRef"
            :model-value="busqueda"
            label="Escaneá o buscá un producto"
            variant="outlined"
            density="comfortable"
            autofocus
            clearable
            @update:model-value="onBusquedaChange"
            @keydown.enter.prevent="onBusquedaEnter"
        />

        <v-list v-if="productosStore.productos.length > 0">
          <v-list-item
              v-for="producto in productosStore.productos"
              :key="producto.id"
              :title="producto.nombre"
              :subtitle="`${producto.codigoBarras} · stock actual: ${producto.stockActual}`"
              @click="seleccionarProducto(producto)"
          />
        </v-list>
      </template>

      <v-card v-else>
        <v-card-title>{{ productoSeleccionado.nombre }}</v-card-title>
        <v-card-subtitle>{{ productoSeleccionado.codigoBarras }} · stock actual: {{ productoSeleccionado.stockActual }}</v-card-subtitle>
        <v-card-text>
          <v-text-field
              v-model.number="cantidad"
              type="number"
              label="Cantidad recibida"
              variant="outlined"
              density="comfortable"
              autofocus
              @keydown.enter.prevent="confirmarIngreso"
          />
        </v-card-text>
        <v-card-actions>
          <v-btn variant="text" @click="cancelarSeleccion">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="primary" size="large" :disabled="!cantidad" @click="confirmarIngreso">Confirmar</v-btn>
        </v-card-actions>
      </v-card>
    </div>
  </v-container>
</template>