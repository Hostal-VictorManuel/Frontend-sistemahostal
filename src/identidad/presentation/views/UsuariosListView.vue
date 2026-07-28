<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import { debounce } from '@/shared/utils/debounce';
import useUsuariosStore from '@/identidad/application/usuarios.store';
import type { Rol } from '@/identidad/domain/model/usuario.model';
import UsuarioFormDialog from './UsuarioFormDialog.vue';

const usuariosStore = useUsuariosStore();

const filtros = reactive<{ texto: string; rol: Rol | null; estado: 'Activo' | 'Inactivo' | null }>({
  texto: '',
  rol: null,
  estado: null,
});

const dialogAbierto = ref(false);
const usuarioSeleccionado = ref<number | null>(null);

const dialogPasswordAbierto = ref(false);
const idParaPassword = ref<number | null>(null);
const nuevaPassword = ref('');
const buscarDebounced = debounce(buscar, 400);
watch(() => filtros.texto, buscarDebounced);
watch([() => filtros.rol, () => filtros.estado], buscar);

const headers = [
  { title: 'Nombre completo', key: 'nombreCompleto' },
  { title: 'Usuario', key: 'nombreUsuario' },
  { title: 'Rol', key: 'rol' },
  { title: 'Estado', key: 'estado' },
  { title: 'Acciones', key: 'acciones', sortable: false },
];

function buscar() {
  usuariosStore.listar({
    texto: filtros.texto || undefined,
    rol: filtros.rol || undefined,
    estado: filtros.estado || undefined,
  });
}

function abrirNuevo() {
  usuarioSeleccionado.value = null;
  dialogAbierto.value = true;
}

function abrirEditar(id: number) {
  usuarioSeleccionado.value = id;
  dialogAbierto.value = true;
}

async function toggleEstado(id: number, estadoActual: 'Activo' | 'Inactivo') {
  if (estadoActual === 'Activo') {
    await usuariosStore.desactivar(id);
  } else {
    await usuariosStore.activar(id);
  }
}

function abrirRestablecerPassword(id: number) {
  idParaPassword.value = id;
  nuevaPassword.value = '';
  dialogPasswordAbierto.value = true;
}

async function confirmarRestablecerPassword() {
  if (!idParaPassword.value || !nuevaPassword.value) return;
  await usuariosStore.restablecerPassword(idParaPassword.value, nuevaPassword.value);
  dialogPasswordAbierto.value = false;
}

onMounted(buscar);
</script>

<template>
  <v-container fluid>
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="4">
        <v-text-field
            v-model="filtros.texto"
            label="Buscar por nombre o usuario"
            density="comfortable"
            hide-details
            clearable
        />
      </v-col>
      <v-col cols="6" md="3">
        <v-select v-model="filtros.rol" :items="['Administrador', 'Recepcionista']" label="Rol" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="6" md="3">
        <v-select v-model="filtros.estado" :items="['Activo', 'Inactivo']" label="Estado" density="comfortable" hide-details clearable />
      </v-col>
      <v-col cols="12" md="2" class="text-right">
        <v-btn color="primary" @click="abrirNuevo">Nuevo usuario</v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="usuariosStore.error" type="error" variant="tonal" density="compact" class="mb-4">
      {{ usuariosStore.error }}
    </v-alert>

    <v-data-table :headers="headers" :items="usuariosStore.usuarios" :loading="usuariosStore.cargando" item-value="id">
      <template #item.estado="{ item }">
        <v-chip :color="item.estado === 'Activo' ? 'green' : 'grey'" size="small">
          {{ item.estado }}
        </v-chip>
      </template>
      <template #item.acciones="{ item }">
        <v-btn icon="mdi-pencil" variant="text" size="small" @click="abrirEditar(item.id)">
          <v-icon icon="mdi-pencil" />
          <v-tooltip activator="parent" location="top">Editar usuario</v-tooltip>
        </v-btn>
        <v-btn
            :icon="item.estado === 'Activo' ? 'mdi-account-off' : 'mdi-account-check'"
            variant="text"
            size="small"
            @click="toggleEstado(item.id, item.estado)"
        >
          <v-icon :icon="item.estado === 'Activo' ? 'mdi-account-off' : 'mdi-account-check'" />
          <v-tooltip activator="parent" location="top">
            {{ item.estado === 'Activo' ? 'Desactivar usuario' : 'Activar usuario' }}
          </v-tooltip>
        </v-btn>
        <v-btn icon="mdi-lock-reset" variant="text" size="small" @click="abrirRestablecerPassword(item.id)">
          <v-icon icon="mdi-lock-reset" />
          <v-tooltip activator="parent" location="top">Restablecer contraseña</v-tooltip>
        </v-btn>
      </template>
    </v-data-table>

    <UsuarioFormDialog v-model="dialogAbierto" :usuario-id="usuarioSeleccionado" @guardado="buscar" />

    <v-dialog v-model="dialogPasswordAbierto" max-width="420">
      <v-card>
        <v-card-title>Restablecer contraseña</v-card-title>
        <v-card-text>
          <v-text-field v-model="nuevaPassword" type="password" label="Nueva contraseña" variant="outlined" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogPasswordAbierto = false">Cancelar</v-btn>
          <v-btn color="primary" @click="confirmarRestablecerPassword">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>