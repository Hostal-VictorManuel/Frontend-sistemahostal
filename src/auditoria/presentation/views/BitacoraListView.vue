<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import useBitacoraStore from '@/auditoria/application/bitacora.store';
import useUsuariosStore from '@/identidad/application/usuarios.store';

const bitacoraStore = useBitacoraStore();
const usuariosStore = useUsuariosStore();

const filtros = reactive<{ usuarioId: number | null; fecha: string; tipoOperacion: string; modulo: string | null }>({
  usuarioId: null,
  fecha: '',
  tipoOperacion: '',
  modulo: null,
});

const modulos = ['Identidad', 'Catalogo', 'Inventario', 'Ventas'];

const tiposOperacion = [
  'Login',
  'Logout',
  'Creacion',
  'Modificacion',
  'IngresoInventario',
  'AjusteInventario',
  'VentaRegistrada',
  'VentaAnulada',
  'VentaTransferida',
];
const headers = [
  { title: 'Fecha', key: 'fechaHora' },
  { title: 'Usuario', key: 'nombreUsuario' },
  { title: 'Módulo', key: 'modulo' },
  { title: 'Operación', key: 'tipoOperacion' },
  { title: 'Detalle', key: 'detalle' },
];

const coloresPorModulo: Record<string, string> = {
  Ventas: 'blue',
  Inventario: 'orange',
  Identidad: 'grey',
  Catalogo: 'green',
  Pagos: 'teal',
  Turnos: 'purple',
};

function buscar() {
  bitacoraStore.listar({
    usuarioId: filtros.usuarioId || undefined,
    fecha: filtros.fecha || undefined,
    tipoOperacion: filtros.tipoOperacion || undefined,
    modulo: filtros.modulo || undefined,
  });
}

watch([() => filtros.usuarioId,
  () => filtros.fecha,
  () => filtros.modulo,
  () => filtros.tipoOperacion], buscar);

function formatearFecha(fechaIso: string) {
  return new Date(fechaIso).toLocaleString('es-PE');
}

onMounted(() => {
  usuariosStore.listar();
  buscar();
});
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="3">
        <v-select
            v-model="filtros.usuarioId"
            :items="usuariosStore.usuarios"
            item-title="nombreCompleto"
            item-value="id"
            label="Usuario"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
      <v-col cols="6" md="3">
        <v-select v-model="filtros.modulo" :items="modulos" label="Módulo" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="3">
        <v-text-field v-model="filtros.fecha" type="date" label="Fecha" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="3">
        <v-select
            v-model="filtros.tipoOperacion"
            :items="tiposOperacion"
            label="Tipo de operación"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
    </v-row>

    <v-alert v-if="bitacoraStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ bitacoraStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="bitacoraStore.registros" :loading="bitacoraStore.cargando" item-value="id">
      <template #item.fechaHora="{ item }">{{ formatearFecha(item.fechaHora) }}</template>
      <template #item.modulo="{ item }">
        <v-chip :color="coloresPorModulo[item.modulo] ?? 'default'" size="small">{{ item.modulo }}</v-chip>
      </template>
    </v-data-table>
  </v-container>
</template>