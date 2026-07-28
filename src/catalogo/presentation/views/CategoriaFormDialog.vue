<script setup lang="ts">
import { computed, watch } from 'vue';
import { useForm, useField } from 'vee-validate';
import useCategoriasStore from '@/catalogo/application/categorias.store';

const props = defineProps<{
  modelValue: boolean;
  categoriaId: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'guardado'): void;
}>();

const categoriasStore = useCategoriasStore();
const esEdicion = computed(() => props.categoriaId !== null);

const { handleSubmit, resetForm, setValues } = useForm();

const { value: nombre, errorMessage: errorNombre } = useField<string>(
    'nombre',
    (value) => (value ? true : 'El nombre es obligatorio.')
);

watch(
    () => props.modelValue,
    (abierto) => {
      if (!abierto) return;

      if (props.categoriaId !== null) {
        const categoria = categoriasStore.categorias.find((c) => c.id === props.categoriaId);
        setValues({ nombre: categoria?.nombre ?? '' });
      } else {
        resetForm();
      }
    }
);

const onSubmit = handleSubmit(async (values) => {
  if (esEdicion.value && props.categoriaId !== null) {
    await categoriasStore.actualizar(props.categoriaId, values.nombre);
  } else {
    await categoriasStore.crear(values.nombre);
  }
  emit('guardado');
  emit('update:modelValue', false);
});

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="420" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>{{ esEdicion ? 'Editar categoría' : 'Nueva categoría' }}</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onSubmit">
          <v-text-field
              v-model="nombre"
              :error-messages="errorNombre ? [errorNombre] : []"
              label="Nombre"
              variant="outlined"
              density="comfortable"
              autofocus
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