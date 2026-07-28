<script setup lang="ts">
import { computed, watch } from 'vue';
import { useForm, useField } from 'vee-validate';
import useTrabajadoresStore from '@/trabajadores/application/trabajadores.store';

const props = defineProps<{
  modelValue: boolean;
  trabajadorId: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'guardado'): void;
}>();

const trabajadoresStore = useTrabajadoresStore();
const esEdicion = computed(() => props.trabajadorId !== null);

const { handleSubmit, resetForm, setValues } = useForm();

const { value: nombre, errorMessage: errorNombre } = useField<string>(
    'nombre',
    (value) => (value ? true : 'El nombre es obligatorio.')
);

watch(
    () => props.modelValue,
    (abierto) => {
      if (!abierto) return;

      if (props.trabajadorId !== null) {
        const trabajador = trabajadoresStore.trabajadores.find((t) => t.id === props.trabajadorId);
        setValues({ nombre: trabajador?.nombre ?? '' });
      } else {
        resetForm();
      }
    }
);

const onSubmit = handleSubmit(async (values) => {
  if (esEdicion.value && props.trabajadorId !== null) {
    await trabajadoresStore.actualizar(props.trabajadorId, values.nombre);
  } else {
    await trabajadoresStore.crear(values.nombre);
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
      <v-card-title>{{ esEdicion ? 'Editar trabajador' : 'Nuevo trabajador' }}</v-card-title>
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