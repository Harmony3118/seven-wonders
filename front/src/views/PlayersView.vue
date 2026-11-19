<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import CarteView from '../components/CarteAge.vue'
import { useGameStore } from '@/stores/game.ts'

const store = useGameStore()
const isKnownGame = true

onMounted(async () => {
  await store.loadView()
})
</script>

<template>
  <div v-if="isKnownGame">
    <!-- <p>Partie {{ gameSession.id }}</p> -->
    <h1>Joueur {{ store.view ? store.view.playerId : '-1' }}</h1>
    <!-- <h1>Joueur {{ store }}</h1> -->
    <p>À toi de jouer.</p>

    <h2>Carte de l'age ??</h2>
    <div
      v-for="card in store.view?.handGame"
      :style="{ display: 'grid', flexDirection: 'row', gap: '0.5em' }"
    >
      <CarteView :card="card" />
      <!-- <div v-for="carte in gameSession.deck_cartes[1]" :key="carte.nom">
      <CarteView :carte="carte" /> -->
    </div>
  </div>

  <div v-else>
    <h1>Partie introuvable</h1>
    <p>Cette session n'est pas disponible dans ce navigateur.</p>
    <RouterLink :to="{ name: 'new' }">Créer une partie</RouterLink>
  </div>
</template>
