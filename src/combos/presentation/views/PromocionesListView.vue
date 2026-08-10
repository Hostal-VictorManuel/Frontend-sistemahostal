<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import useCombosStore from '@/combos/application/combos.store';
import { debounce } from '@/shared/utils/debounce';
import ComboFormDialog from './ComboFormDialog.vue';
import ComboSemanaFormDialog from './ComboSemanaFormDialog.vue';

const combosStore = useCombosStore();

const texto = ref('');
const dialogAbierto = ref(false);
const dialogSemanaAbierto = ref(false);

const headers = [
  { title: 'Nombre', key: 'nombre' },
  { title: 'Tipo', key: 'tipo' },
  { title: 'Categoría', key: 'categoria' },
  { title: 'Precio combo', key: 'precioCombo' },
  { title: 'Productos', key: 'items', sortable: false },
  { title: 'Vigencia', key: 'fechaFinVigencia' },
  { title: 'Estado', key: 'estado' },
  { title: 'Acciones', key: 'acciones', sortable: false },
];

function buscar() {
  combosStore.listar(texto.value);
}

const buscarDebounced = debounce(buscar, 400);
watch(texto, buscarDebounced);

function resumenItems(items: { nombreProducto: string; cantidadRequerida: number }[]) {
  return items.map((i) => `${i.cantidadRequerida} × ${i.nombreProducto}`).join(', ');
}

function formatearFecha(fechaIso: string | null) {
  return fechaIso ? new Date(fechaIso).toLocaleDateString('es-PE') : '—';
}

async function desactivar(id: number) {
  await combosStore.desactivar(id);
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
        <v-btn variant="outlined" class="mr-2" @click="dialogSemanaAbierto = true">Crear combo de la semana</v-btn>
        <v-btn color="primary" @click="dialogAbierto = true">Nuevo combo permanente</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="combosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ combosStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="combosStore.combos" :loading="combosStore.cargando" item-value="id">
      <template #item.precioCombo="{ item }">S/ {{ item.precioCombo.toFixed(2) }}</template>
      <template #item.items="{ item }">{{ resumenItems(item.items) }}</template>
      <template #item.fechaFinVigencia="{ item }">{{ formatearFecha(item.fechaFinVigencia) }}</template>
      <template #item.categoria="{ item }">
        <v-chip :color="item.categoria === 'ComboDeLaSemana' ? 'purple' : 'default'" size="small">
          {{ item.categoria === 'ComboDeLaSemana' ? 'Combo de la semana' : 'Permanente' }}
        </v-chip>
      </template>
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activo' ? 'green' : 'grey'" size="small">{{ item.estado }}</v-chip>
      </template>
      <template #item.acciones="{ item }">
        <v-btn v-if="item.estado === 'Activo'" icon="mdi-cancel" variant="text" size="small" @click="desactivar(item.id)">
          <v-icon icon="mdi-cancel" />
          <v-tooltip activator="parent" location="top">Desactivar combo</v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <ComboFormDialog v-model="dialogAbierto" @guardado="buscar" />
    <ComboSemanaFormDialog v-model="dialogSemanaAbierto" @guardado="buscar" />
  </v-container>
</template>