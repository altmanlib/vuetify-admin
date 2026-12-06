import { vuetify } from "./plugins/vuetify";
import "./styles/main.css";
import { createPinia } from "pinia";
import { createApp } from "vue";

import App from "./App.vue";
import { permissionDirective } from "./directives/permission";
import { router } from "./router";

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(vuetify);
app.directive("permission", permissionDirective);

app.mount("#app");
