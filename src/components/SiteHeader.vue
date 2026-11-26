<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { readFavorites } from '../services/favorites'

const route = useRoute()
const count = ref(readFavorites().length)
const refresh = () => { count.value = readFavorites().length }
onMounted(() => { window.addEventListener('storage', refresh); window.addEventListener('favorites-updated', refresh) })
onUnmounted(() => { window.removeEventListener('storage', refresh); window.removeEventListener('favorites-updated', refresh) })
const isHome = computed(() => route.name === 'home')
</script>

<template>
  <header class="site-header">
    <div class="container d-flex align-items-center justify-content-between gap-3 flex-wrap">
      <RouterLink class="brand" to="/">
        <img src="../assets/logo.png" alt="Logo original de GameZone">
        <span>GamerZone</span>
      </RouterLink>
      <nav aria-label="Navegación principal">
        <RouterLink class="nav-link-custom" :class="{ active: isHome }" to="/">Inicio</RouterLink>
        <RouterLink class="nav-link-custom" :class="{ active: route.name === 'favorites' }" to="/favoritos">
          Favoritos <span class="badge rounded-pill">{{ count }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
