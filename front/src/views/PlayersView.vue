<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import CarteView from '../components/CarteAge.vue'
import type { Age } from '../../../shared/types.ts'
import { useGameStore } from '@/stores/game.ts'

const route = useRoute()
const store = useGameStore()
// const isKnownGame = computed(() => hasGameSession(gameId.value))
const isKnownGame = true

const nb_carte_tour = 7
const nb_cartes_totale = 7
// const i_départ = ((playerId.value + nb_carte_tour) % gameSession.playerCount) * nb_cartes_totale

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

    <div v-for="age in 3">
      <h2>Carte de l'age {{ age }}</h2>
      <div
        v-for="i in nb_carte_tour"
        :style="{ display: 'grid', flexDirection: 'row', gap: '0.5em' }"
      >
        {{ console.log(i) }}
        <!-- <CarteView
          v-if="gameSession.deck_cartes"
          :carte="gameSession.deck_cartes[age as Age][i_départ + i - 1]"
        /> -->
        <!-- <div v-for="carte in gameSession.deck_cartes[1]" :key="carte.nom">
        <CarteView :carte="carte" /> -->
      </div>
    </div>
  </div>

  <div v-else>
    <h1>Partie introuvable</h1>
    <p>Cette session n'est pas disponible dans ce navigateur.</p>
    <RouterLink :to="{ name: 'new' }">Créer une partie</RouterLink>
  </div>
</template>
