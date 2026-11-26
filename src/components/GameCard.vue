<script setup>
import { RouterLink } from 'vue-router'
defineProps({ game: { type: Object, required: true }, favorite: { type: Boolean, default: false } })
defineEmits(['remove'])
const priceOf = game => {
  const price = game.salePrice || game.cheapest
  return price ? `US$ ${Number(price).toFixed(2)}` : 'Sin precio disponible'
}
</script>

<template>
  <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
    <article class="game-card h-100">
      <div class="game-image">
        <img :src="game.thumb || ''" :alt="`Portada de ${game.title || game.external || 'videojuego'}`" loading="lazy">
      </div>
      <div class="game-info">
        <p class="game-label">{{ favorite ? 'FAVORITO' : 'OFERTA DIGITAL' }}</p>
        <h3>{{ game.title || game.external || 'Juego sin nombre' }}</h3>
        <div class="game-data">
          <span>Precio: <strong>{{ priceOf(game) }}</strong></span>
        </div>
        <RouterLink v-if="!favorite" class="btn btn-primary w-100" :to="`/detalle/${game.gameID}`">Ver detalle</RouterLink>
        <button v-else class="btn btn-outline-danger w-100" type="button" @click="$emit('remove', game.gameID)">Quitar de favoritos</button>
      </div>
    </article>
  </div>
</template>
