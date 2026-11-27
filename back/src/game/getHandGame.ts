import { Carte } from '../../../shared/types'
import { getGame } from '../store'
import { GameSession } from './types'

export function getHandGame(playerId: number): { id: number; name: string; color: string }[] {
  const gameStore = getGame()
  if (!gameStore) {
    return []
  }

  const i_depart = ((playerId + gameStore.turn) % gameStore.playerCount) * gameStore.turn

  const handGame = gameStore.deck_cartes[gameStore.age]
    .slice(i_depart, i_depart + gameStore.turn)
    .map((carte) => ({
      id: carte.id,
      name: carte.nom,
      color: carte.couleur,
    }))

  return handGame
}
