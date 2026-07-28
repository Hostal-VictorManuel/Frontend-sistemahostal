import { createApp } from 'vue';
import App from './App.vue';
import vuetify from '@/plugins/vuetify';
import pinia from '@/pinia';
import router from '@/router';

const app = createApp(App)
    .use(vuetify)
    .use(pinia)
    .use(router);

router.isReady().then(() => app.mount('#app'));