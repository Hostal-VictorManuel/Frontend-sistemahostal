<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useForm, useField } from 'vee-validate';
import useProductosStore from '@/catalogo/application/productos.store';
import useCategoriasStore from '@/catalogo/application/categorias.store';

const props = defineProps<{
  modelValue: boolean;
  productoId: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'guardado'): void;
}>();

const productosStore = useProductosStore();
const categoriasStore = useCategoriasStore();
const esEdicion = computed(() => props.productoId !== null);
const cargandoDetalle = ref(false);

const { handleSubmit, resetForm, setValues } = useForm();

const { value: codigoBarras, errorMessage: errorCodigoBarras } = useField<string>(
    'codigoBarras',
    (value) => (value ? true : 'El código de barras es obligatorio.')
);
const { value: nombre, errorMessage: errorNombre } = useField<string>(
    'nombre',
    (value) => (value ? true : 'El nombre es obligatorio.')
);
const { value: categoriaId, errorMessage: errorCategoriaId } = useField<number | null>(
    'categoriaId',
    (value) => (value ? true : 'La categoría es obligatoria.')
);
const { value: precio, errorMessage: errorPrecio } = useField<number | null>(
    'precio',
    (value) => (value && value > 0 ? true : 'El precio debe ser mayor a 0.')
);
const { value: stockInicial, errorMessage: errorStockInicial } = useField<number | null>(
    'stockInicial',
    (value) => (esEdicion.value || value !== null ? true : 'El stock inicial es obligatorio.')
);
const { value: stockMinimo, errorMessage: errorStockMinimo } = useField<number | null>(
    'stockMinimo',
    (value) => (value !== null && value >= 0 ? true : 'El stock mínimo es obligatorio.')
);

watch(
    () => props.modelValue,
    async (abierto) => {
      if (!abierto) return;

      if (categoriasStore.categorias.length === 0) {
        await categoriasStore.listar();
      }

      if (props.productoId !== null) {
        cargandoDetalle.value = true;
        const detalle = await productosStore.obtenerDetalle(props.productoId);
        setValues({
          codigoBarras: detalle.codigoBarras,
          nombre: detalle.nombre,
          categoriaId: detalle.categoriaId,
          precio: detalle.precio,
          stockMinimo: detalle.stockMinimo,
        });
        cargandoDetalle.value = false;
      } else {
        resetForm();
      }
    }
);

const onSubmit = handleSubmit(async (values) => {
  if (esEdicion.value && props.productoId !== null) {
    await productosStore.actualizar(props.productoId, {
      nombre: values.nombre,
      categoriaId: values.categoriaId,
      precio: values.precio,
      stockMinimo: values.stockMinimo,
    });
  } else {
    await productosStore.crear({
      codigoBarras: values.codigoBarras,
      nombre: values.nombre,
      categoriaId: values.categoriaId,
      precio: values.precio,
      stockInicial: values.stockInicial,
      stockMinimo: values.stockMinimo,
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
  <v-dialog :model-value="modelValue" max-width="520" @update:model-value="emit('update:modelValue', $event)">
    <v-card :loading="cargandoDetalle">
      <v-card-title>{{ esEdicion ? 'Editar producto' : 'Nuevo producto' }}</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onSubmit">
          <v-text-field
              v-model="codigoBarras"
              :error-messages="errorCodigoBarras ? [errorCodigoBarras] : []"
              :disabled="esEdicion"
              label="Código de barras"
              hint="Podés escanearlo con el lector"
              persistent-hint
              variant="outlined"
              density="comfortable"
              autofocus
              @keydown.enter.prevent
          />
          <v-text-field
              v-model="nombre"
              :error-messages="errorNombre ? [errorNombre] : []"
              label="Nombre"
              variant="outlined"
              density="comfortable"
          />
          <v-select
              v-model="categoriaId"
              :error-messages="errorCategoriaId ? [errorCategoriaId] : []"
              :items="categoriasStore.categorias.filter((c) => c.estado === 'Activa')"
              item-title="nombre"
              item-value="id"
              label="Categoría"
              variant="outlined"
              density="comfortable"
          />
          <v-text-field
              v-model.number="precio"
              :error-messages="errorPrecio ? [errorPrecio] : []"
              type="number"
              step="0.01"
              label="Precio"
              variant="outlined"
              density="comfortable"
          />
          <v-text-field
              v-if="!esEdicion"
              v-model.number="stockInicial"
              :error-messages="errorStockInicial ? [errorStockInicial] : []"
              type="number"
              label="Stock inicial"
              variant="outlined"
              density="comfortable"
          />
          <v-text-field
              v-model.number="stockMinimo"
              :error-messages="errorStockMinimo ? [errorStockMinimo] : []"
              type="number"
              label="Stock mínimo"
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