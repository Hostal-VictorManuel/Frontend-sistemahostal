<script setup lang="ts">
import { ref } from 'vue';
import { useForm, useField } from 'vee-validate';
import { useRouter } from 'vue-router';
import useAuthStore from '@/identidad/application/auth.store';

const router = useRouter();
const authStore = useAuthStore();

const mostrarPassword = ref(false);
const cargando = ref(false);

const { handleSubmit } = useForm();

const { value: nombreUsuario, errorMessage: errorUsuario } = useField<string>(
    'nombreUsuario',
    (value) => (value ? true : 'El usuario es obligatorio.')
);

const { value: password, errorMessage: errorPassword } = useField<string>(
    'password',
    (value) => (value ? true : 'La contraseña es obligatoria.')
);

const onSubmit = handleSubmit(async (values) => {
  cargando.value = true;
  try {
    await authStore.login(values.nombreUsuario, values.password);
    await router.push('/');
  } catch {
    // el mensaje de error queda en authStore.error y se muestra en el template
  } finally {
    cargando.value = false;
  }
});
</script>

<template>
  <v-container class="fill-height" fluid>
    <v-row justify="center" align="center" class="fill-height">
      <v-col cols="12" sm="8" md="4">
        <v-card elevation="4">
          <v-card-title class="text-h5 text-center py-6">Sistema Hostal</v-card-title>
          <v-card-text>
            <v-form @submit.prevent="onSubmit">
              <v-text-field
                  v-model="nombreUsuario"
                  :error-messages="errorUsuario ? [errorUsuario] : []"
                  label="Usuario"
                  variant="outlined"
                  density="comfortable"
                  autofocus
              />
              <v-text-field
                  v-model="password"
                  :error-messages="errorPassword ? [errorPassword] : []"
                  :type="mostrarPassword ? 'text' : 'password'"
                  :append-inner-icon="mostrarPassword ? 'mdi-eye-off' : 'mdi-eye'"
                  @click:append-inner="mostrarPassword = !mostrarPassword"
                  label="Contraseña"
                  variant="outlined"
                  density="comfortable"
              />
              <v-alert
                  v-if="authStore.error"
                  type="error"
                  variant="tonal"
                  density="compact"
                  class="mb-4"
              >
                {{ authStore.error }}
              </v-alert>
              <v-btn type="submit" color="primary" block size="large" :loading="cargando">
                Ingresar
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>