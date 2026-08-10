<script setup lang="ts">
import useVentaActivaStore from '@/ventas/application/venta-activa.store';

const ventaActivaStore = useVentaActivaStore();

async function aplicar(comboId: number) {
  await ventaActivaStore.aplicarCombo(comboId);
}

function descartar() {
  ventaActivaStore.descartarSugerenciasCombo();
}
</script>

<template>
  <v-dialog :model-value="ventaActivaStore.combosSugeridos.length > 0" max-width="440" persistent>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-tag-heart-outline" color="green" class="mr-2" />
        Combo{{ ventaActivaStore.combosSugeridos.length > 1 ? 's' : '' }} disponible{{
          ventaActivaStore.combosSugeridos.length > 1 ? 's' : ''
        }}
      </v-card-title>
      <v-card-text>
        <v-list>
          <v-list-item
              v-for="combo in ventaActivaStore.combosSugeridos"
              :key="combo.comboId"
              :title="combo.nombreCombo"
              :subtitle="`Descuento: S/ ${combo.montoDescuento.toFixed(2)} (aplica x${combo.vecesAplicado})`"
          >
            <template #append>
              <v-btn size="small" color="primary" @click="aplicar(combo.comboId)">Aplicar</v-btn>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="descartar">No aplicar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>