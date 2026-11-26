
<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { askGameAssistant } from '../services/ai'

const props = defineProps({
  games: { type: Array, default: () => [] }
})

const question = ref('')
const answer = ref('')
const foundGames = ref([])
const loading = ref(false)
const error = ref('')
const searched = ref(false)

async function recommend() {
  if (!question.value.trim()) return

  loading.value = true
  error.value = ''
  answer.value = ''
  foundGames.value = []
  searched.value = false

  try {
    const result = await askGameAssistant(question.value.trim(), props.games)

    answer.value = result.answer || ''
    foundGames.value = result.games || []
    searched.value = true
  } catch (err) {
    error.value = err.message || 'No se pudo consultar al asistente. Intentá nuevamente.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="ai-panel mt-5">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
      <div>
        <p class="eyebrow mb-1">GameBot</p>
        <h2 class="h4 fw-bold mb-0">¿Qué tipo de juego estás buscando?</h2>
      </div>
      <span class="ai-tag">GEMINI </span>
    </div>

    <p class="text-secondary">
      Decile a Gamebot qué tipo de juego querés y tu presupuesto, el con gusto te recomendara las opciones de nuestro catálogo. (los juegos que ya estan cargados)
    </p>

    <form class="d-flex flex-column flex-sm-row gap-2" @submit.prevent="recommend">
      <input
        v-model="question"
        class="form-control"
        placeholder="Ej.: Quiero un juego de aventura económico..."
        :disabled="loading"
      >

      <button class="btn btn-dark" :disabled="loading || !question.trim()">
        {{ loading ? 'Pensando...' : 'Recomendar' }}
      </button>
    </form>

    <div v-if="loading" class="small text-secondary mt-3" role="status">
      Gemini está analizando el catálogo...
    </div>

    <div v-if="error" class="alert alert-warning mt-3 mb-0">
      {{ error }}
    </div>

    <div v-if="searched" class="ai-answer mt-3">
      <h3 class="h6 fw-bold mb-2">Respuesta de GameZone</h3>
      <p v-if="answer" class="mb-3">{{ answer }}</p>

      <div v-if="foundGames.length">
        <h3 class="h6 fw-bold mb-3">Juegos encontrados</h3>

        <div class="d-flex flex-column gap-2">
          <div
            v-for="game in foundGames"
            :key="game.gameID"
            class="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3 border rounded"
          >
            <div>
              <strong>{{ game.title || game.external }}</strong>
              <div class="small text-secondary">
                Desde US$ {{ game.salePrice || game.cheapest || 'Consultar' }}
              </div>
            </div>

            <RouterLink
              :to="{ name: 'detail', params: { id: game.gameID } }"
              class="btn btn-primary btn-sm"
            >
              Ver juego
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
