<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game.ts'

const route = useRoute()
const router = useRouter()
const store = useGameStore()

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
