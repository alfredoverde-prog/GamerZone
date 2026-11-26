<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { getGameDetail } from '../services/cheapshark'
import { addFavorite, isFavorite } from '../services/favorites'

const props = defineProps({ id: String })
const detail = ref(null)
const loading = ref(true)
const error = ref('')
const saved = ref(false)
const info = computed(() => detail.value?.info || {})
async function load() {
  loading.value = true; error.value = ''; detail.value = null
  try { detail.value = await getGameDetail(props.id); saved.value = isFavorite(props.id) }
  catch { error.value = 'Ocurrió un error al consultar la API. Podés volver a intentarlo.' }
  finally { loading.value = false }
}
function save() {
  addFavorite({ gameID: info.value.gameID || props.id, title: info.value.title, thumb: info.value.thumb, cheapest: detail.value?.cheapestPriceEver?.price || '' })
  saved.value = true
}
onMounted(load)
watch(() => props.id, load)
</script>

<template>
  <main>
    <section class="page-title"><div class="container"><p class="eyebrow">DETALLE DEL VIDEOJUEGO</p><h1>{{ info.title || 'Información del juego' }}</h1><RouterLink to="/" class="text-decoration-none">← Volver al catálogo</RouterLink></div></section>
    <section class="container py-4">
      <div v-if="loading" class="text-center py-5"><div class="spinner-border text-primary"></div><p class="mt-2">Cargando detalle...</p></div>
      <div v-else-if="error" class="alert alert-danger">{{ error }} <button class="btn btn-sm btn-outline-danger ms-2" @click="load">Reintentar</button></div>
      <div v-else class="detail-panel">
        <div class="row g-4 align-items-start">
          <div class="col-md-4 text-center"><img class="detalle-imagen" :src="info.thumb || ''" :alt="`Portada de ${info.title}`"></div>
          <div class="col-md-8">
            <p class="game-label">INFORMACIÓN DEL JUEGO</p>
            <h2 class="fw-bold">{{ info.title }}</h2>
            <p><strong>Precio más bajo registrado:</strong> {{ detail.cheapestPriceEver ? `US$ ${detail.cheapestPriceEver.price}` : 'Sin información' }}</p>
            <p><strong>Steam App ID:</strong> {{ info.steamAppID || 'No disponible' }}</p>
            <p><strong>Ofertas encontradas:</strong> {{ detail.deals?.length ?? 0 }}</p>
            <button class="btn" :class="saved ? 'btn-secondary' : 'btn-primary'" :disabled="saved" @click="save">{{ saved ? '★ Ya está en favoritos' : '☆ Agregar a favoritos' }}</button>
          </div>
        </div>
        <div v-if="detail.deals?.length" class="mt-4">
          <h3 class="h5 fw-bold">Ofertas disponibles</h3>
          <div class="table-responsive"><table class="table table-sm align-middle"><thead><tr><th>Tienda ID</th><th>Precio</th><th>Descuento</th></tr></thead><tbody><tr v-for="(deal, index) in detail.deals.slice(0, 8)" :key="deal.dealID || index"><td>{{ deal.storeID }}</td><td>US$ {{ deal.price }}</td><td>{{ Number(deal.savings || 0).toFixed(0) }}%</td></tr></tbody></table></div>
        </div>
      </div>
    </section>
  </main>
</template>
