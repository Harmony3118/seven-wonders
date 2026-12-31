import { Carte } from './types'
import type { Action, TurnResult } from '../../../shared/typesGame'
import type { GameSession, Player } from './types'

export function playAction(game: GameSession, player: Player, action: Action): TurnResult {
  game.actions.set(player.id, action)

  if (game.actions.size !== game.playerCount) {
    return {
      turnResolved: false,
      waitingFor: game.playerCount - game.actions.size,
      ageEnded: false,
      gameEnded: false,
    }
  }

  // Résolution de tour
  const result = resolveTurn(game)

  return { ...result }
}

function resolveTurn(game: GameSession): TurnResult {
  console.log('Resolution tour')

  for (const player of game.players) {
    const action: Action | undefined = game.actions.get(player.id)
    if (!action) throw new Error('Joueur n a pas joué')

    const card: Carte | undefined = game.deck_cartes[game.age].find((c) => c.id === action.choice)

    if (!card) throw new Error('Carte choisie inconnue')
    if (player.selectedCards.some((c) => c.nom === card.nom))
      throw new Error('Carte déjà dans ton jeu')

    player.selectedCards.push(card)
    const idx: number = game.deck_cartes[game.age].indexOf(card)
    game.deck_cartes[game.age].splice(idx, 1)
  }

  game.turn -= 1
  game.actions.clear()
  let ageEnded: boolean = false
  let gameEnded: boolean = false

  if (game.turn === 1) {
    game.turn = 6 + game.extensions.length
    game.age += 1
    ageEnded = true
    resolveAge()

    if (game.age > 3) {
      gameEnded = true
    }
  }
  return { turnResolved: true, waitingFor: 0, ageEnded, gameEnded }
}

function resolveAge(): void {
  // combat militaire
  // actions des extensions (leaders, combats maritimes, constructions communes,...)
  // redistribution des cartes
}
