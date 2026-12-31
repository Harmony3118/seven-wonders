<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import CarteView from '../components/CarteAge.vue'
import { useGameStore } from '@/stores/game.ts'

const store = useGameStore()

onMounted(() => store.connect())
onUnmounted(() => store.disconnect())

async function test(id: number) {
  await store.sendAction(id)
}
</script>

<template>
  <p v-if="!store.connected">Connexion au serveur...</p>
  <div v-if="store.view">
    <h1>Joueur {{ store.view.playerId }}</h1>
    <p v-if="store.view.waitingFor == 0">À toi de jouer. (still : {{ store.view.waitingFor }})</p>
    <p v-else>En attente de {{ store.view.waitingFor }} joueur(s)</p>

    <div class="boardPlayer">
      <div style="display: flex; flex-wrap: wrap; gap: 0.5em">
        <CarteView v-for="card in store.view?.selectedCards" :key="card.id" :card="card" />
      </div>
    </div>

    <div class="handDisplay">
      <h2>Carte de l'age {{ store.view.age }}</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5em">
        <CarteView
          v-for="card in store.view?.handGame"
          :key="card.id"
          :card="card"
          @click="test(card.id)"
        />
      </div>
    </div>
  </div>

  <div v-else>
    <h1>Partie introuvable</h1>
    <p>Cette session n'est pas disponible dans ce navigateur.</p>
    <RouterLink :to="{ name: 'new' }">Créer une partie</RouterLink>
  </div>
</template>
