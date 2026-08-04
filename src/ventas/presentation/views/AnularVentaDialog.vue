<script setup lang="ts">
import { ref, watch } from 'vue';
import useVentasStore from '@/ventas/application/ventas.store';

const props = defineProps<{
  modelValue: boolean;
  ventaId: number | null;
  numeroVenta: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'anulada'): void;
}>();

const ventasStore = useVentasStore();
const motivo = ref('');
const errorMotivo = ref('');

watch(
    () => props.modelValue,
    (abierto) => {
      if (abierto) {
        motivo.value = '';
        errorMotivo.value = '';
      }
    }
);

async function confirmar() {
  if (!motivo.value.trim()) {
    errorMotivo.value = 'El motivo es obligatorio.';
    return;
  }
  if (!props.ventaId) return;
  await ventasStore.anular(props.ventaId, motivo.value.trim());
  emit('anulada');
  emit('update:modelValue', false);
}

function cerrar() {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="420" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>Anular venta {{ numeroVenta }}</v-card-title>
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Esta acción no se puede deshacer. El stock de los productos se devuelve automáticamente.
        </p>
        <v-textarea
            v-model="motivo"
            :error-messages="errorMotivo ? [errorMotivo] : []"
            label="Motivo de la anulación"
            variant="outlined"
            density="comfortable"
            rows="3"
            autofocus
            @update:model-value="errorMotivo = ''"
        />
        <v-card-actions class="pl-0">
          <v-spacer />
          <v-btn variant="text" @click="cerrar">Cancelar</v-btn>
          <v-btn color="error" @click="confirmar">Confirmar anulación</v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>