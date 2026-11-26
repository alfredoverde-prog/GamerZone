<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getFeaturedGames, searchGames } from '../services/cheapshark'
import GameCard from '../components/GameCard.vue'
import AiAssistant from '../components/AiAssistant.vue'

const route = useRoute()
const router = useRouter()
const games = ref([])
const loading = ref(false)
const error = ref('')
const term = ref(String(route.query.q || ''))
const category = ref(String(route.query.precio || 'todos'))
const visibleCount = ref(12)
let debounceTimer

const title = computed(() => term.value.trim() ? `Resultados para “${term.value.trim()}”` : 'Juegos destacados')
const filteredGames = computed(() => games.value.filter(game => {
  const price = Number(game.salePrice || game.cheapest || 0)
  if (category.value === 'economico') return price > 0 && price <= 10
  if (category.value === 'medio') return price > 10 && price <= 30
  if (category.value === 'premium') return price > 30
  return true
}))
const visibleGames = computed(() => filteredGames.value.slice(0, visibleCount.value))

async function loadFeatured(force = false) {
  loading.value = true; error.value = ''
  try { games.value = await getFeaturedGames(force) }
  catch { error.value = 'No pudimos cargar los videojuegos. Revisá tu conexión e intentá nuevamente.' }
  finally { loading.value = false }
}
async function runSearch(value) {
  if (!value.trim()) { await loadFeatured(); return }
  loading.value = true; error.value = ''
  try { games.value = await searchGames(value.trim()) }
  catch { error.value = 'No pudimos realizar la búsqueda. Revisá tu conexión e intentá nuevamente.' }
  finally { loading.value = false }
}
function updateSearchInUrl(q) {
  router.replace({
    name: 'home',
    query: {
      ...(q ? { q } : {}),
      ...(category.value !== 'todos' ? { precio: category.value } : {}),
    },
  })
}

function submitSearch() {
  clearTimeout(debounceTimer)
  const q = term.value.trim()
  updateSearchInUrl(q)
  if (q) runSearch(q)
  else loadFeatured()
}
function reset() {
  term.value = ''; category.value = 'todos'; visibleCount.value = 12
  router.replace({ name: 'home', query: {} })
}

watch(term, value => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    const q = value.trim()
    updateSearchInUrl(q)
    if (q) runSearch(q)
    else loadFeatured()
  }, 350)
})


watch(() => route.query.q, value => {
  const q = String(value || '')
  if (term.value.trim() !== q) term.value = q
})
watch(category, value => {
  visibleCount.value = 12
  router.replace({ name: 'home', query: { ...(term.value.trim() ? { q: term.value.trim() } : {}), ...(value !== 'todos' ? { precio: value } : {}) } })
})
watch(filteredGames, () => { visibleCount.value = 12 })
onMounted(() => route.query.q ? runSearch(String(route.query.q)) : loadFeatured())
onUnmounted(() => clearTimeout(debounceTimer))
</script>

<template>
  <main>
    <section class="hero">
      <div class="container hero-content">
        <div>
          <p class="eyebrow">CATÁLOGO DE VIDEOJUEGOS</p>
          <h1>Encontrá tu próximo juego😎🎮</h1>
        </div>
        <form class="search-box" role="search" @submit.prevent="submitSearch">
          <label for="busqueda" class="visually-hidden">juego</label>
          <input id="busqueda" v-model="term" type="search" class="form-control" placeholder="Ej.: Batman, Resident Evil, The Witcher..." autocomplete="off">
          <button class="btn btn-dark" type="submit">Buscar</button>
        </form>
      </div>
    </section>

    <section class="container py-4">
      <div class="section-heading">
        <div><p class="eyebrow">NUESTROS</p><h2>{{ title }}</h2></div>
        
      </div>
      <div class="filter-row mb-4">
        <label for="filtroPrecio" class="fw-semibold">Filtrar por rango de precio:</label>
        <select id="filtroPrecio" v-model="category" class="form-select">
          <option value="todos">Todos los precios</option>
          <option value="economico">Económicos · Hasta US$ 10</option>
          <option value="medio">Intermedios · US$ 10 a 30</option>
          <option value="premium">Premium · Más de US$ 30</option>
        </select>
      </div>
      <div v-if="loading" class="text-center py-5" aria-live="polite"><div class="spinner-border text-primary" role="status"></div><p class="mt-2 mb-0">Cargando juegos...</p></div>
      <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }} <button class="btn btn-sm btn-outline-danger ms-2" @click="term ? runSearch(term) : loadFeatured(true)">Reintentar</button></div>
      <div v-else-if="!visibleGames.length" class="alert alert-warning">Vaya... no encontramos el juego que buscabas 😭.</div>
      <div v-else class="row g-4"><GameCard v-for="game in visibleGames" :key="game.gameID" :game="game" /></div>
      <div v-if="!loading && visibleCount < filteredGames.length" class="text-center mt-4">
        <button class="btn btn-outline-primary" @click="visibleCount += 12">Cargar más jueguitos</button>
      </div>
      <AiAssistant :games="games" />
    </section>
  </main>
</template>
