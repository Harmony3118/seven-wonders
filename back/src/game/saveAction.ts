import { Carte } from '../../../shared/typesCard'
import type { Action, TurnResult } from '../../../shared/typesGame'
import type { GameSession, Player } from './types'
import { getGame } from '../store'

export function saveAction(token: string, action: Action): TurnResult {
  const game: GameSession | null = getGame()
  if (!game) throw new Error('Pas de jeu en cours')

  const player: Player | undefined = game.players.find((p) => p.token === token)
  if (!player) throw new Error('Joueur inconnue')

  if (!game.actions.get(player.id)) {
    game.waitingOn -= 1
  }
  game.actions.set(player.id, action)

  console.log('game.waitingOn', game.waitingOn)
  if (game.waitingOn > 0) {
    return { turnResolved: false, ageEnded: false, gameEnded: false }
  }

  console.log(game.actions)

  // Résolution de tour
  const result = resolveTurn()
  console.log(game.actions)

  return { ...result }
}

function resolveTurn(): TurnResult {
  console.log('Resolution tour')
  const game: GameSession | null = getGame()
  if (!game) throw new Error('Pas de jeu en cours')

  for (const player of game.players) {
    const action: Action | undefined = game.actions.get(player.id)
    if (!action) throw new Error('Joueur n a pas joué')

    const card: Carte | undefined = game.deck_cartes[game.age].find((c) => c.id === action.choice)
    if (!card) throw new Error('Carte choisie inconnue')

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
  return { turnResolved: true, ageEnded, gameEnded }
}

function resolveAge(): void {
  // combat militaire
  // actions des extensions (leaders, combats maritimes, constructions communes,...)
  // redistribution des cartes
}
