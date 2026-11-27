import { getGame } from '../store'
import { Action } from './types'

type TurnResult = {
  turnResolved: boolean
  ageEnded: boolean
  gameEnded: boolean
}

export function saveAction(token: string, action: Action): TurnResult {
  const game = getGame()
  if (!game) throw new Error('Pas de jeu en cours')

  const player = game.players.find((p) => p.token === token)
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
  const game = getGame()
  if (!game) throw new Error('Pas de jeu en cours')

  for (const player of game.players) {
    const action = game.actions.get(player.id)
    if (!action) throw new Error('Joueur n a pas joué')

    const card = game.deck_cartes[game.age].find((c) => c.id === action.choice)
    if (!card) throw new Error('Carte choisie inconnue')

    player.selectedCards.push(card)
    const i = game.deck_cartes[game.age].indexOf(card)
    game.deck_cartes[game.age].splice(i, 1)
  }

  game.turn -= 1
  game.actions.clear()
  let ageEnded = false
  let gameEnded = false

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
