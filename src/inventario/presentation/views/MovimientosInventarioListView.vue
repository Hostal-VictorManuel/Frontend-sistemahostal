<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import useMovimientosInventarioStore from '@/inventario/application/movimientos-inventario.store';
import useProductosStore from '@/catalogo/application/productos.store';

const movimientosStore = useMovimientosInventarioStore();
const productosStore = useProductosStore();

const filtros = reactive<{ productoId: number | null; fecha: string }>({
  productoId: null,
  fecha: '',
});

const headers = [
  { title: 'Fecha', key: 'fechaHora' },
  { title: 'Producto', key: 'nombreProducto' },
  { title: 'Tipo', key: 'tipo' },
  { title: 'Cantidad', key: 'cantidad' },
  { title: 'Motivo / Venta', key: 'referencia' },
  { title: 'Usuario', key: 'nombreUsuario' },
];

const coloresPorTipo: Record<string, string> = {
  Ingreso: 'green',
  Ajuste: 'orange',
  Salida: 'red',
};

function buscar() {
  movimientosStore.listar({
    productoId: filtros.productoId || undefined,
    fecha: filtros.fecha || undefined,
  });
}

watch([() => filtros.productoId, () => filtros.fecha], buscar);

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleString('es-PE');
}

onMounted(() => {
  productosStore.listar({ estado: 'Activo' });
  buscar();
});
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="6">
        <v-select
            v-model="filtros.productoId"
            :items="productosStore.productos"
            item-title="nombre"
            item-value="id"
            label="Producto"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field v-model="filtros.fecha" type="date" label="Fecha" density="comfortable" hide-details clearable />
      </v-col>
    </v-row>

    <v-alert v-if="movimientosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ movimientosStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="movimientosStore.movimientos" :loading="movimientosStore.cargando" item-value="id">
      <template #item.fechaHora="{ item }">{{ formatearFecha(item.fechaHora) }}</template>
      <template #item.tipo="{ item }">
        <v-chip :color="coloresPorTipo[item.tipo] ?? 'default'" size="small">{{ item.tipo }}</v-chip>
      </template>
      <template #item.cantidad="{ item }">
        <span :class="item.cantidad < 0 ? 'text-error' : 'text-success'">{{ item.cantidad > 0 ? '+' : '' }}{{ item.cantidad }}</span>
      </template>
      <template #item.referencia="{ item }">
        <span v-if="item.motivo">{{ item.motivo }}</span>
        <span v-else-if="item.ventaId">Venta #{{ item.ventaId }}</span>
        <span v-else class="text-medium-emphasis">—</span>
      </template>
    </v-data-table>
  </v-container>
</template>