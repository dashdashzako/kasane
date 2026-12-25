import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/zen-old-mincho'

import './main.css'

const app = createApp(App)

app.use(router)

app.mount('#app')
