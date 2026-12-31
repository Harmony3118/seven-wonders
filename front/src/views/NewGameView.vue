<script setup lang="ts">
import { computed, ref, type ComputedRef, type Ref } from 'vue'
// import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import type { CreateGameResponse } from '@/types'

// const router = useRouter()
const gameStore = useGameStore()

const nbJoueurs: Ref<number> = ref(3)
const EXTENSIONS: string[] = ['Base', 'Armada', 'Cities', 'Leaders']
const selectedExtention: Ref<string[]> = ref(['Base'])

const created = ref<CreateGameResponse | null>(null)

const links: ComputedRef<{ playerId: number; token: string; url: string }[]> = computed(
  () =>
    created.value?.players.map((p) => ({
      playerId: p.playerId,
      token: p.token,
      url: `${window.location.origin}/join/${p.token}`,
    })) ?? [],
)

async function startGame(): Promise<void> {
  try {
    created.value = await gameStore.createGame({
      playerCount: nbJoueurs.value,
      extensions: selectedExtention.value,
    })
    // router.push({ name: 'player-game', params: { gameId: gameId, playerId: 1 } })
    // router.push({ name: 'game', params: { id: gameId } })
  } catch {
    // gestion d'erreur dans gameStore
  }
}

async function copy(url: string): Promise<void> {
  await navigator.clipboard.writeText(url)
}
</script>

<template>
  <form v-if="!created" @submit.prevent="startGame" class="formulaire">
    <!-- <p>Nombre de joueurs : {{ nbJoueurs }}{{ nbJoueurs == 2 ? ' + 1 virtuel' : '' }}</p> -->
    <label id="nb-joueurs">Nombre de joueurs : {{ nbJoueurs }}</label>
    <input id="nb-joueurs" type="range" v-model.number="nbJoueurs" min="3" max="7" step="1" />

    <fieldset class="extensions">
      <legend>Extensions</legend>
      <label v-for="ext in EXTENSIONS" :key="ext">
        <input
          type="checkbox"
          :value="ext"
          v-model="selectedExtention"
          :disabled="ext === 'Base'"
        />
        {{ ext }}
      </label>
    </fieldset>
    

    <button type="submit" :disabled="gameStore.loading">
      {{ gameStore.loading ? 'Création...' : 'Démarrer la partie' }}
    </button>

    <p v-if="gameStore.error" class="erreur">{{ gameStore.error }}</p>
  </form>

  <section v-else class="liens">
    <h2>Partie créée !</h2>
    <p>Envoie son lien à chaque joueur.</p>
    <nav aria-label="Pages des joueurs">
      <ul class="liste-joueurs">
        <li v-for="link in links" :key="link.playerId" class="joueur">
          <RouterLink
            class="joueur-nom"
            :to="{ name: 'join', params: { token: link.token } }"
            target="_blank"
            rel="noopener"
          >
            <!-- :to="{ name: 'game', params: { id: created.gameId } }" -->
            Joueur {{ link.playerId }}
          </RouterLink>
          <button type="button" class="secondaire" @click="copy(link.url)">Copier le lien</button>
        </li>
      </ul>
    </nav>
  </section>
</template>

<style scoped>
/* --- Formulaire --- */
.formulaire {
  display: flex;
  flex-direction: column;
  gap: var(--espace);
}

.extensions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border: 1px solid rgb(0 0 0 / 0.2);
  border-radius: var(--rayon);
  padding: var(--espace);
}

.erreur {
  color: var(--couleur-erreur);
}

/* --- Liens des joueurs --- */
.liens {
  display: flex;
  flex-direction: column;
  gap: var(--espace);
}

.liste-joueurs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.joueur {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--espace);
  padding: 0.75rem var(--espace);
  background: white;
  border: 1px solid rgb(0 0 0 /0.15);
}

.joueur-nom {
  font-weight: 600;
  color: var(--couleur-texte);
}

.secondaire {
  background: transparent;
  color: var(--couleur-accent);
  border: 2px solid var(--couleur-accent);
}
</style>
