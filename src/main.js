import './services/firebase'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import DetailView from './views/DetailView.vue'
import FavoritesView from './views/FavoritesView.vue'
import NotFoundView from './views/NotFoundView.vue'
import './assets/style.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/detalle/:id', name: 'detail', component: DetailView, props: true },
  { path: '/favoritos', name: 'favorites', component: FavoritesView },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 } },
})

createApp(App).use(router).mount('#app')
