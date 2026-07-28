<script setup lang="ts">
import useAuthStore from '@/identidad/application/auth.store';

const authStore = useAuthStore();
</script>

<template>
  <v-container>
    <v-row justify="center" class="mt-8">
      <v-col cols="12" md="8" class="text-center">
        <h1 class="text-h4 mb-2">
          Bienvenido, {{ authStore.usuario?.nombreCompleto }}
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          Rol: {{ authStore.usuario?.rol }}
        </p>
        <p class="text-body-2 text-medium-emphasis mt-4">
          Dashboard en construcción — acá van los KPIs de Reportes (Épicas 10-12)
          una vez que tengamos esos endpoints.
        </p>
      </v-col>
    </v-row>
  </v-container>
</template>