<script setup lang="ts">
import { ref, watch } from 'vue';
import { useForm, useField } from 'vee-validate';
import useCombosStore from '@/combos/application/combos.store';
import useProductosStore from '@/catalogo/application/productos.store';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'guardado'): void;
}>();

const combosStore = useCombosStore();
const productosStore = useProductosStore();

interface FilaItem {
  productoId: number | null;
  cantidadRequerida: number | null;
}

const { handleSubmit, resetForm } = useForm();

const { value: nombre, errorMessage: errorNombre } = useField<string>(
    'nombre',
    (value) => (value ? true : 'El nombre es obligatorio.')
);
const { value: tipo, errorMessage: errorTipo } = useField<'PorCantidad' | 'PorCombinacion' | null>(
    'tipo',
    (value) => (value ? true : 'El tipo es obligatorio.')
);
const { value: precioCombo, errorMessage: errorPrecio } = useField<number | null>(
    'precioCombo',
    (value) => (value && value > 0 ? true : 'El precio del combo debe ser mayor a 0.')
);

const items = ref<FilaItem[]>([{ productoId: null, cantidadRequerida: null }]);
const errorItems = ref('');

watch(
    () => props.modelValue,
    (abierto) => {
      if (!abierto) return;
      resetForm();
      items.value = [{ productoId: null, cantidadRequerida: null }];
      errorItems.value = '';
      if (productosStore.productos.length === 0) {
        productosStore.listar({ estado: 'Activo' });
      }
    }
);

function agregarItem() {
  items.value.push({ productoId: null, cantidadRequerida: null });
}

function quitarItem(index: number) {
  items.value.splice(index, 1);
}

const onSubmit = handleSubmit(async (values) => {
  const itemsValidos = items.value.filter((i) => i.productoId && i.cantidadRequerida);
  if (!itemsValidos.length) {
    errorItems.value = 'Agregá al menos un producto con su cantidad requerida.';
    return;
  }
  errorItems.value = '';

  await combosStore.crearComboSemana({
    nombre: values.nombre,
    tipo: values.tipo,
    precioCombo: values.precioCombo,
    items: itemsValidos.map((i) => ({
      productoId: i.productoId as number,
      cantidadRequerida: i.cantidadRequerida as number,
    })),
  });
  emit('guardado');
  emit('update:modelValue', false);
});

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="520" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>Crear combo de la semana</v-card-title>
      <v-card-text>
        <v-alert type="info" variant="tonal" density="compact" class="mb-4">
          Este combo vence automáticamente en 7 días. Usalo con el producto que n8n te sugirió por correo, o cualquier
          otro que quieras promocionar esta semana.
        </v-alert>
        <v-form @submit.prevent="onSubmit">
          <v-text-field
              v-model="nombre"
              :error-messages="errorNombre ? [errorNombre] : []"
              label="Nombre del combo"
              variant="outlined"
              density="comfortable"
              autofocus
          />
          <v-select
              v-model="tipo"
              :error-messages="errorTipo ? [errorTipo] : []"
              :items="[
              { title: 'Por cantidad (mismo producto)', value: 'PorCantidad' },
              { title: 'Por combinación (productos distintos)', value: 'PorCombinacion' },
            ]"
              item-title="title"
              item-value="value"
              label="Tipo de combo"
              variant="outlined"
              density="comfortable"
          />
          <v-text-field
              v-model.number="precioCombo"
              :error-messages="errorPrecio ? [errorPrecio] : []"
              type="number"
              step="0.01"
              label="Precio del combo"
              variant="outlined"
              density="comfortable"
          />

          <p class="text-body-2 font-weight-bold mt-2 mb-1">Productos del combo</p>
          <v-alert v-if="errorItems" type="error" variant="tonal" density="compact" class="mb-2">
            {{ errorItems }}
          </v-alert>
          <div v-for="(item, index) in items" :key="index" class="d-flex align-center mb-2">
            <v-select
                v-model="item.productoId"
                :items="productosStore.productos"
                item-title="nombre"
                item-value="id"
                label="Producto"
                variant="outlined"
                density="comfortable"
                hide-details
                class="mr-2"
            />
            <v-text-field
                v-model.number="item.cantidadRequerida"
                type="number"
                label="Cantidad"
                variant="outlined"
                density="comfortable"
                hide-details
                style="max-width: 110px"
                class="mr-2"
            />
            <v-btn icon="mdi-delete" variant="text" size="small" :disabled="items.length === 1" @click="quitarItem(index)" />
          </div>
          <v-btn variant="text" size="small" prepend-icon="mdi-plus" @click="agregarItem">Agregar producto</v-btn>

          <v-card-actions class="pl-0 mt-4">
            <v-spacer />
            <v-btn variant="text" @click="cerrar">Cancelar</v-btn>
            <v-btn color="primary" type="submit">Crear combo de la semana</v-btn>
          </v-card-actions>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>