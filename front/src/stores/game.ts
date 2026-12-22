import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { PlayerView, GameConfiguration } from './../../../shared/typesGame'
import type { CreateGameResponse, Identity } from '@/types'
import * as gameApi from '@/services/gameApi'
import * as gameEvents from '@/services/gameEvents'
import { loadIdentity, saveIdentity } from '@/services/identityStorage'
import PlayersView from '@/views/PlayersView.vue'

export const useGameStore = defineStore('game', () => {
  // Etat
  const identity = ref<Identity | null>(loadIdentity())
  const loading = ref(false)
  const error = ref<string | null>(null)
  const view = ref<PlayerView | null>(null)
  const connected = ref(false)
  let stopListening: (() => void) | null = null

  function setIdentity(value: Identity): void {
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

  async function sendAction(id: number): Promise<void> {
    if (!identity.value) return
    error.value = null
    try {
      const action = { choice: id }
      const saveActionResult = await gameApi.saveActionRequest(identity.value.token, action)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue'
    }
  }

  function connect() {
    if (!identity.value) return
    stopListening?.()
    stopListening = gameEvents.subscribeToGame(identity.value.token, {
      onView: (v) => (view.value = v),
      onWaiting: (w) => {
        if (view.value) view.value.waitingFor = w.waitingFor
      },
      onOpen: () => (connected.value = true),
      onError: () => (connected.value = false),
    })
  }

  function disconnect() {
    stopListening?.()
    stopListening = null
    connected.value = false
  }

  return {
    identity,
    loading,
    error,
    view,
    connected,
    createGame,
    setIdentity,
    sendAction,
    connect,
    disconnect,
  }
})
