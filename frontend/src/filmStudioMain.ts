import { createApp } from 'vue'
import FilmStudioStandalone from './FilmStudioStandalone.vue'
import './style.css'

document.documentElement.lang = 'ar'
document.documentElement.dir = 'rtl'
document.documentElement.setAttribute('data-theme', 'dark')

createApp(FilmStudioStandalone).mount('#app')
