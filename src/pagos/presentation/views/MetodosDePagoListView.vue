<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';
import useAuthStore from '@/identidad/application/auth.store';
import { debounce } from '@/shared/utils/debounce';
import MetodoDePagoFormDialog from './MetodoDePagoFormDialog.vue';

const metodosDePagoStore = useMetodosDePagoStore();
const authStore = useAuthStore();
const esAdministrador = authStore.usuario?.rol === 'Administrador';

const texto = ref('');
const dialogAbierto = ref(false);
const metodoSeleccionado = ref<number | null>(null);

const headers = [
  { title: 'Nombre', key: 'nombre' },
  { title: 'Estado', key: 'estado' },
  { title: 'Acciones', key: 'acciones', sortable: false },
];

function buscar() {
  metodosDePagoStore.listar(texto.value);
}

const buscarDebounced = debounce(buscar, 400);
watch(texto, buscarDebounced);

function abrirNuevo() {
  metodoSeleccionado.value = null;
  dialogAbierto.value = true;
}

function abrirEditar(id: number) {
  metodoSeleccionado.value = id;
  dialogAbierto.value = true;
}

async function toggleEstado(id: number, estadoActual: 'Activo' | 'Inactivo') {
  if (estadoActual === 'Activo') {
    await metodosDePagoStore.desactivar(id);
  } else {
    await metodosDePagoStore.activar(id);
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
      <v-col v-if="esAdministrador" cols="12" md="6" class="text-right">
        <v-btn color="primary" @click="abrirNuevo">Nuevo método de pago</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="metodosDePagoStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ metodosDePagoStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="metodosDePagoStore.metodosDePago" :loading="metodosDePagoStore.cargando" item-value="id">
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activo' ? 'green' : 'grey'" size="small">
          {{ item.estado }}
        </v-chip>
      </template>
      <template #item.acciones="{ item }">
        <template v-if="esAdministrador">
          <v-btn icon="mdi-pencil" variant="text" size="small" @click="abrirEditar(item.id)">
            <v-icon icon="mdi-pencil" />
            <v-tooltip activator="parent" location="top">Editar método de pago</v-tooltip>
          </v-btn>
          <v-btn
              :icon="item.estado === 'Activo' ? 'mdi-eye-off' : 'mdi-eye'"
              variant="text"
              size="small"
              @click="toggleEstado(item.id, item.estado)"
          >
            <v-icon :icon="item.estado === 'Activo' ? 'mdi-eye-off' : 'mdi-eye'" />
            <v-tooltip activator="parent" location="top">
              {{ item.estado === 'Activo' ? 'Desactivar' : 'Activar' }}
            </v-tooltip>
          </v-btn>
        </template>
      </template>
    </v-data-table>

    <MetodoDePagoFormDialog v-model="dialogAbierto" :metodo-id="metodoSeleccionado" @guardado="buscar" />
  </v-container>
</template>