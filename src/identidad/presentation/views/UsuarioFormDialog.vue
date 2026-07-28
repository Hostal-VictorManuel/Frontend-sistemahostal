<script setup lang="ts">
import { computed, watch } from 'vue';
import { useForm, useField } from 'vee-validate';
import useUsuariosStore from '@/identidad/application/usuarios.store';
import type { Rol } from '@/identidad/domain/model/usuario.model';

const props = defineProps<{
  modelValue: boolean;
  usuarioId: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'guardado'): void;
}>();

const usuariosStore = useUsuariosStore();
const esEdicion = computed(() => props.usuarioId !== null);

const { handleSubmit, resetForm, setValues } = useForm();

const { value: nombreCompleto, errorMessage: errorNombreCompleto } = useField<string>(
    'nombreCompleto',
    (value) => (value ? true : 'El nombre completo es obligatorio.')
);
const { value: nombreUsuario, errorMessage: errorNombreUsuario } = useField<string>(
    'nombreUsuario',
    (value) => (value ? true : 'El usuario es obligatorio.')
);
const { value: password, errorMessage: errorPassword } = useField<string>(
    'password',
    (value) => {
      if (esEdicion.value) return true;
      if (!value) return 'La contraseña es obligatoria.';
      if (value.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
      return true;
    }
);
const { value: rol, errorMessage: errorRol } = useField<Rol | null>(
    'rol',
    (value) => (value ? true : 'El rol es obligatorio.')
);

watch(
    () => props.modelValue,
    (abierto) => {
      if (!abierto) return;

      if (props.usuarioId !== null) {
        const usuario = usuariosStore.usuarios.find((u) => u.id === props.usuarioId);
        setValues({
          nombreCompleto: usuario?.nombreCompleto ?? '',
          nombreUsuario: usuario?.nombreUsuario ?? '',
          password: '',
          rol: usuario?.rol ?? null,
        });
      } else {
        resetForm();
      }
    }
);

const onSubmit = handleSubmit(async (values) => {
  if (esEdicion.value && props.usuarioId !== null) {
    await usuariosStore.actualizar(props.usuarioId, {
      nombreCompleto: values.nombreCompleto,
      nombreUsuario: values.nombreUsuario,
      rol: values.rol,
    });
  } else {
    await usuariosStore.crear({
      nombreCompleto: values.nombreCompleto,
      nombreUsuario: values.nombreUsuario,
      password: values.password,
      rol: values.rol,
    });
  }
  emit('guardado');
  emit('update:modelValue', false);
});

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="480" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>{{ esEdicion ? 'Editar usuario' : 'Nuevo usuario' }}</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onSubmit">
          <v-text-field
              v-model="nombreCompleto"
              :error-messages="errorNombreCompleto ? [errorNombreCompleto] : []"
              label="Nombre completo"
              variant="outlined"
              density="comfortable"
          />
          <v-text-field
              v-model="nombreUsuario"
              :error-messages="errorNombreUsuario ? [errorNombreUsuario] : []"
              label="Usuario"
              variant="outlined"
              density="comfortable"
          />
          <v-text-field
              v-if="!esEdicion"
              v-model="password"
              :error-messages="errorPassword ? [errorPassword] : []"
              type="password"
              label="Contraseña"
              variant="outlined"
              density="comfortable"
          />
          <v-select
              v-model="rol"
              :error-messages="errorRol ? [errorRol] : []"
              :items="['Administrador', 'Recepcionista']"
              label="Rol"
              variant="outlined"
              density="comfortable"
          />
          <v-card-actions class="pl-0">
            <v-spacer />
            <v-btn variant="text" @click="cerrar">Cancelar</v-btn>
            <v-btn color="primary" type="submit">Guardar</v-btn>
          </v-card-actions>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>