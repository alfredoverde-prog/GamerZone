<script setup>
import { ref, onMounted } from 'vue'
import GameCard from '../components/GameCard.vue'
import { readFavorites, removeFavorite } from '../services/favorites'
const favorites = ref([])
function refresh() { favorites.value = readFavorites() }
function remove(id) { removeFavorite(id); refresh() }
onMounted(refresh)
</script>

<template>
  <main>
    <section class="page-title"><div class="container"><p class="eyebrow">TU COLECCIÓN DE</p><h1>Videojuegos favoritos</h1></div></section>
    <section class="container py-4">
      <div v-if="!favorites.length" class="alert alert-info">Vaya, todavía no guardaste ni un jueguito 😔</div>
      <TransitionGroup v-else name="favorite-list" tag="div" class="row g-4" aria-label="Lista de videojuegos favoritos">
        <GameCard v-for="game in favorites" :key="game.gameID" :game="game" favorite @remove="remove" />
      </TransitionGroup>
    </section>
  </main>
</template>
