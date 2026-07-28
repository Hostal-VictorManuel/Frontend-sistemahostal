<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import useProductosStore from '@/catalogo/application/productos.store';
import useCategoriasStore from '@/catalogo/application/categorias.store';
import useAuthStore from '@/identidad/application/auth.store';
import { debounce } from '@/shared/utils/debounce';
import ProductoFormDialog from './ProductoFormDialog.vue';

const productosStore = useProductosStore();
const categoriasStore = useCategoriasStore();
const authStore = useAuthStore();

const esAdministrador = authStore.usuario?.rol === 'Administrador';

const filtros = reactive<{ texto: string; categoriaId: number | null; estado: 'Activo' | 'Inactivo' | null }>({
  texto: '',
  categoriaId: null,
  estado: null,
});
const verStockCritico = ref(false);

const dialogAbierto = ref(false);
const productoSeleccionado = ref<number | null>(null);

const dialogIngresoAbierto = ref(false);
const dialogAjusteAbierto = ref(false);
const idParaStock = ref<number | null>(null);
const cantidadIngreso = ref<number | null>(null);
const nuevoStockAjuste = ref<number | null>(null);
const motivoAjuste = ref('');

const headers = [
  { title: 'Código', key: 'codigoBarras' },
  { title: 'Nombre', key: 'nombre' },
  { title: 'Categoría', key: 'categoria' },
  { title: 'Precio', key: 'precio' },
  { title: 'Stock', key: 'stockActual' },
  { title: 'Estado', key: 'estado' },
  { title: 'Acciones', key: 'acciones', sortable: false },
];

function buscar() {
  if (verStockCritico.value) {
    productosStore.listarStockCritico();
    return;
  }
  productosStore.listar({
    texto: filtros.texto || undefined,
    categoriaId: filtros.categoriaId || undefined,
    estado: filtros.estado || undefined,
  });
}

const buscarDebounced = debounce(buscar, 400);
watch(() => filtros.texto, buscarDebounced);
watch([() => filtros.categoriaId, () => filtros.estado, verStockCritico], buscar);

function abrirNuevo() {
  productoSeleccionado.value = null;
  dialogAbierto.value = true;
}

function abrirEditar(id: number) {
  productoSeleccionado.value = id;
  dialogAbierto.value = true;
}

async function toggleEstado(id: number, estadoActual: 'Activo' | 'Inactivo') {
  if (estadoActual === 'Activo') {
    await productosStore.desactivar(id);
  } else {
    await productosStore.activar(id);
  }
}

function abrirIngreso(id: number) {
  idParaStock.value = id;
  cantidadIngreso.value = null;
  dialogIngresoAbierto.value = true;
}

async function confirmarIngreso() {
  if (!idParaStock.value || !cantidadIngreso.value) return;
  await productosStore.ingresoStock(idParaStock.value, cantidadIngreso.value);
  dialogIngresoAbierto.value = false;
}

function abrirAjuste(id: number, stockActual: number) {
  idParaStock.value = id;
  nuevoStockAjuste.value = stockActual;
  motivoAjuste.value = '';
  dialogAjusteAbierto.value = true;
}

async function confirmarAjuste() {
  if (!idParaStock.value || nuevoStockAjuste.value === null || !motivoAjuste.value) return;
  await productosStore.ajustarStock(idParaStock.value, nuevoStockAjuste.value, motivoAjuste.value);
  dialogAjusteAbierto.value = false;
}

onMounted(() => {
  if (esAdministrador) {
    categoriasStore.listar();
  }
  buscar();
});
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="3">
        <v-text-field
            v-model="filtros.texto"
            label="Buscar por nombre o código"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
      <v-col cols="6" md="3">
        <v-select
            v-model="filtros.categoriaId"
            :items="categoriasStore.categorias"
            item-title="nombre"
            item-value="id"
            label="Categoría"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
      <v-col cols="6" md="2">
        <v-select v-model="filtros.estado" :items="['Activo', 'Inactivo']" label="Estado" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="2">
        <v-checkbox v-model="verStockCritico" label="Solo stock crítico" density="comfortable" hide-details />
      </v-col>
      <v-col v-if="esAdministrador" cols="6" md="3">
        <v-select
            v-model="filtros.categoriaId"
            :items="categoriasStore.categorias"
            item-title="nombre"
            item-value="id"
            label="Categoría"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
    </v-row>

    <v-alert v-if="productosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ productosStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="productosStore.productos" :loading="productosStore.cargando" item-value="id">
      <template #item.stockActual="{ item }">
        <v-chip :color="item.stockActual <= item.stockMinimo ? 'red' : 'default'" size="small">
          {{ item.stockActual }} / mín. {{ item.stockMinimo }}
        </v-chip>
      </template>
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activo' ? 'green' : 'grey'" size="small">
          {{ item.estado }}
        </v-chip>
      </template>
      <template #item.acciones="{ item }">
        <template v-if="esAdministrador">
          <v-btn icon="mdi-pencil" variant="text" size="small" @click="abrirEditar(item.id)">
            <v-icon icon="mdi-pencil" />
            <v-tooltip activator="parent" location="top">Editar producto</v-tooltip>
          </v-btn>
          <v-btn
              :icon="item.estado === 'Activo' ? 'mdi-eye-off' : 'mdi-eye'"
              variant="text"
              size="small"
              @click="toggleEstado(item.id, item.estado)"
          >
            <v-icon :icon="item.estado === 'Activo' ? 'mdi-eye-off' : 'mdi-eye'" />
            <v-tooltip activator="parent" location="top">
              {{ item.estado === 'Activo' ? 'Desactivar producto' : 'Activar producto' }}
            </v-tooltip>
          </v-btn>
        </template>
        <v-btn icon="mdi-tray-plus" variant="text" size="small" @click="abrirIngreso(item.id)">
          <v-icon icon="mdi-tray-plus" />
          <v-tooltip activator="parent" location="top">Ingresar stock</v-tooltip>
        </v-btn>
        <v-btn v-if="esAdministrador" icon="mdi-tune" variant="text" size="small" @click="abrirAjuste(item.id, item.stockActual)">
          <v-icon icon="mdi-tune" />
          <v-tooltip activator="parent" location="top">Ajustar stock</v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <ProductoFormDialog v-model="dialogAbierto" :producto-id="productoSeleccionado" @guardado="buscar" />

    <v-dialog v-model="dialogIngresoAbierto" max-width="380">
      <v-card>
        <v-card-title>Ingresar stock</v-card-title>
        <v-card-text>
          <v-text-field v-model.number="cantidadIngreso" type="number" label="Cantidad a ingresar" variant="outlined" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogIngresoAbierto = false">Cancelar</v-btn>
          <v-btn color="primary" @click="confirmarIngreso">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogAjusteAbierto" max-width="420">
      <v-card>
        <v-card-title>Ajustar stock</v-card-title>
        <v-card-text>
          <v-text-field v-model.number="nuevoStockAjuste" type="number" label="Nuevo stock" variant="outlined" />
          <v-text-field v-model="motivoAjuste" label="Motivo del ajuste" variant="outlined" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogAjusteAbierto = false">Cancelar</v-btn>
          <v-btn color="primary" @click="confirmarAjuste">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>