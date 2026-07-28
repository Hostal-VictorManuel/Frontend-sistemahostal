<script setup lang="ts">
import { computed, watch } from 'vue';
import { useForm, useField } from 'vee-validate';
import useMetodosDePagoStore from '@/pagos/application/metodos-de-pago.store';

const props = defineProps<{
  modelValue: boolean;
  metodoId: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'guardado'): void;
}>();

const metodosDePagoStore = useMetodosDePagoStore();
const esEdicion = computed(() => props.metodoId !== null);

const { handleSubmit, resetForm, setValues } = useForm();

const { value: nombre, errorMessage: errorNombre } = useField<string>(
    'nombre',
    (value) => (value ? true : 'El nombre es obligatorio.')
);

watch(
    () => props.modelValue,
    (abierto) => {
      if (!abierto) return;

      if (props.metodoId !== null) {
        const metodo = metodosDePagoStore.metodosDePago.find((m) => m.id === props.metodoId);
        setValues({ nombre: metodo?.nombre ?? '' });
      } else {
        resetForm();
      }
    }
);

const onSubmit = handleSubmit(async (values) => {
  if (esEdicion.value && props.metodoId !== null) {
    await metodosDePagoStore.actualizar(props.metodoId, values.nombre);
  } else {
    await metodosDePagoStore.crear(values.nombre);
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
      <v-card-title>{{ esEdicion ? 'Editar método de pago' : 'Nuevo método de pago' }}</v-card-title>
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