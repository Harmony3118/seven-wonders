import { FrontCard, PlayerView } from '../../../shared/typesGame'
import { getHandGame } from './getHandGame'
import type { GameSession } from './types'

export function viewFor(game: GameSession, playerId: number): PlayerView {
  const handGame: FrontCard[] = getHandGame(game, playerId)

  const player = game.players.find((p) => p.id === playerId)
  if (!player) throw new Error('Joueur ID invalide')

  const selectedCards = player.selectedCards.map((carte) => ({
    id: carte.id,
    name: carte.nom,
    color: carte.couleur,
  }))

  return { playerId: playerId, age: game.age, selectedCards, handGame, waitingFor: 0 }
}
