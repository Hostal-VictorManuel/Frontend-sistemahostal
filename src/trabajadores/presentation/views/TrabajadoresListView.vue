<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import useTrabajadoresStore from '@/trabajadores/application/trabajadores.store';
import { debounce } from '@/shared/utils/debounce';
import TrabajadorFormDialog from './TrabajadorFormDialog.vue';

const trabajadoresStore = useTrabajadoresStore();

const texto = ref('');
const dialogAbierto = ref(false);
const trabajadorSeleccionado = ref<number | null>(null);

const headers = [
  { title: 'Nombre', key: 'nombre' },
  { title: 'Estado', key: 'estado' },
  { title: 'Acciones', key: 'acciones', sortable: false },
];

function buscar() {
  trabajadoresStore.listar(texto.value);
}

const buscarDebounced = debounce(buscar, 400);
watch(texto, buscarDebounced);

function abrirNuevo() {
  trabajadorSeleccionado.value = null;
  dialogAbierto.value = true;
}

function abrirEditar(id: number) {
  trabajadorSeleccionado.value = id;
  dialogAbierto.value = true;
}

async function toggleEstado(id: number, estadoActual: 'Activo' | 'Inactivo') {
  if (estadoActual === 'Activo') {
    await trabajadoresStore.desactivar(id);
  } else {
    await trabajadoresStore.activar(id);
  }
}

onMounted(buscar);
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="6">
        <v-text-field v-model="texto" label="Buscar por nombre" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="6" class="text-right">
        <v-btn color="primary" @click="abrirNuevo">Nuevo trabajador</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="trabajadoresStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ trabajadoresStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="trabajadoresStore.trabajadores" :loading="trabajadoresStore.cargando" item-value="id">
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activo' ? 'green' : 'grey'" size="small">
          {{ item.estado }}
        </v-chip>
      </template>
      <template #item.acciones="{ item }">
        <v-btn icon="mdi-pencil" variant="text" size="small" @click="abrirEditar(item.id)">
          <v-icon icon="mdi-pencil" />
          <v-tooltip activator="parent" location="top">Editar trabajador</v-tooltip>
        </v-btn>
        <v-btn
            :icon="item.estado === 'Activo' ? 'mdi-eye-off' : 'mdi-eye'"
            variant="text"
            size="small"
            @click="toggleEstado(item.id, item.estado)"
        >
          <v-icon :icon="item.estado === 'Activo' ? 'mdi-eye-off' : 'mdi-eye'" />
          <v-tooltip activator="parent" location="top">
            {{ item.estado === 'Activo' ? 'Desactivar trabajador' : 'Activar trabajador' }}
          </v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <TrabajadorFormDialog v-model="dialogAbierto" :trabajador-id="trabajadorSeleccionado" @guardado="buscar" />
  </v-container>
</template>