import type { GameConfiguration } from '../../../shared/typesGame'
import type { GameSession } from './types'
import { creerCartes } from './cartes'

export function createGame(config: GameConfiguration): GameSession {
  return {
    id: crypto.randomUUID(),
    playerCount: config.playerCount,
    extensions: [...config.extensions],
    players: Array.from({ length: config.playerCount }, (_, index) => ({
      id: index + 1,
      token: crypto.randomUUID(),
      selectedCards: [],
    })),
    deck_cartes: creerCartes(config.playerCount),
    age: 1,
    turn: 6 + [...config.extensions].length,
    waitingOn: config.playerCount,
    actions: new Map(),
  }
}
