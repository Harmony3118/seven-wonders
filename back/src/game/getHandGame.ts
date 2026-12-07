import type { FrontCard } from '../../../shared/typesCard'
import type { GameSession } from './types'

export function getHandGame(gameStore: GameSession, playerId: number): FrontCard[] {
  const i_depart: number = ((playerId + gameStore.turn) % gameStore.playerCount) * gameStore.turn

  const handGame: FrontCard[] = gameStore.deck_cartes[gameStore.age]
    .slice(i_depart, i_depart + gameStore.turn)
    .map((carte) => ({
      id: carte.id,
      name: carte.nom,
      color: carte.couleur,
    }))

  return handGame
}
