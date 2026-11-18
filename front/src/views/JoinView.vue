<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import CarteView from '../components/CarteAge.vue'
import type { Age } from '../../../shared/types'
import { useGameStore } from '@/stores/game.ts'

const route = useRoute()
const router = useRouter()
const store = useGameStore()
const token = computed(() => Number(route.params.token))
// const isKnownGame = computed(() => hasGameSession(gameId.value))
const isKnownGame = true

const nb_carte_tour = 7
const nb_cartes_totale = 7
// const i_départ = ((playerId.value + nb_carte_tour) % gameSession.playerCount) * nb_cartes_totale

onMounted(async () => {
  const token = route.params.token as string
  if (!token) {
    router.replace({ name: 'new-game' })
    return
  }
  store.setIdentity({ token })
  router.replace({ name: 'player-game' })
})
</script>

<template>
  <p>Connexion à la page...</p>
</template>
