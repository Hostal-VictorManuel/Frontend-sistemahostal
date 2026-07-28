<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { debounce } from '@/shared/utils/debounce';
import useCategoriasStore from '@/catalogo/application/categorias.store';
import CategoriaFormDialog from './CategoriaFormDialog.vue';


const categoriasStore = useCategoriasStore();

const texto = ref('');
const dialogAbierto = ref(false);
const categoriaSeleccionada = ref<number | null>(null);
const buscarDebounced = debounce(buscar, 400);
watch(texto, buscarDebounced);

const headers = [
  { title: 'Nombre', key: 'nombre' },
  { title: 'Estado', key: 'estado' },
  { title: 'Productos', key: 'cantidadProductos' },
  { title: 'Creada', key: 'fechaCreacion' },
  { title: 'Acciones', key: 'acciones', sortable: false },
];

function buscar() {
  categoriasStore.listar(texto.value);
}

function abrirNueva() {
  categoriaSeleccionada.value = null;
  dialogAbierto.value = true;
}

function abrirEditar(id: number) {
  categoriaSeleccionada.value = id;
  dialogAbierto.value = true;
}

async function toggleEstado(id: number, estadoActual: 'Activa' | 'Inactiva') {
  if (estadoActual === 'Activa') {
    await categoriasStore.desactivar(id);
  } else {
    await categoriasStore.activar(id);
  }
}

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

onMounted(buscar);
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="6">
        <v-text-field
            v-model="texto"
            label="Buscar por nombre"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
      <v-col cols="12" md="6" class="text-right">
        <v-btn color="primary" @click="abrirNueva">Nueva categoría</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="categoriasStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ categoriasStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="categoriasStore.categorias" :loading="categoriasStore.cargando" item-value="id">
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activa' ? 'green' : 'grey'" size="small">
          {{ item.estado }}
        </v-chip>
      </template>
      <template #item.fechaCreacion="{ item }">
        {{ formatearFecha(item.fechaCreacion) }}
      </template>
      <template #item.acciones="{ item }">
        <v-btn icon="mdi-pencil" variant="text" size="small" @click="abrirEditar(item.id)">
          <v-icon icon="mdi-pencil" />
          <v-tooltip activator="parent" location="top">Editar categoría</v-tooltip>
        </v-btn>
        <v-btn
            :icon="item.estado === 'Activa' ? 'mdi-eye-off' : 'mdi-eye'"
            variant="text"
            size="small"
            @click="toggleEstado(item.id, item.estado)"
        >
          <v-icon :icon="item.estado === 'Activa' ? 'mdi-eye-off' : 'mdi-eye'" />
          <v-tooltip activator="parent" location="top">
            {{ item.estado === 'Activa' ? 'Desactivar categoría' : 'Activar categoría' }}
          </v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <CategoriaFormDialog v-model="dialogAbierto" :categoria-id="categoriaSeleccionada" @guardado="buscar" />
  </v-container>
</template>