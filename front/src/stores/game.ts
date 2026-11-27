import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as gameApi from '@/services/gameApi'
import { loadIdentity, saveIdentity } from '@/services/identityStorage'
import type { CreateGameResponse, GameConfiguration, Identity, PlayerView } from '@/types'

export const useGameStore = defineStore('game', () => {
  // Etat
  const identity = ref<Identity | null>(loadIdentity())
  const loading = ref(false)
  const error = ref<string | null>(null)

  function setIdentity(value: Identity) {
    identity.value = value
    saveIdentity(value)
  }

  async function createGame(config: GameConfiguration): Promise<CreateGameResponse> {
    loading.value = true
    error.value = null

    try {
      const created = await gameApi.createGameRequest(config)
      const me = created.players[0]
      setIdentity({ token: me.token })
      return created
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue'
      throw e
    } finally {
      loading.value = false
    }
  }

  const view = ref<PlayerView | null>(null)

  async function loadView() {
    if (!identity.value) return
    error.value = null
    try {
      view.value = await gameApi.fetchView(identity.value.token)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue'
    }
  }

  async function sendAction(id: number) {
    if (!identity.value) return
    error.value = null
    try {
      const action = { choice: id }
      const saveActionResult = await gameApi.saveActionRequest(identity.value.token, action)
      // if (saveActionResult.turnResolved) {
      //   arrayJspQui.forEach(p => {await gameApi.fetchView(p.token)
          
      //   });
      // }
      view.value = await gameApi.fetchView(identity.value.token)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue'
    }
  }

  return { identity, loading, error, view, createGame, setIdentity, loadView, sendAction }
})
