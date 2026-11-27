import { Age, Carte } from '../../../shared/types'

export type GameConfiguration = {
  playerCount: number
  extensions: string[]
}

export type Player = {
  id: number
  token: string
  selectedCards: Carte[]
  // points: {
  //   shield: number
  //   laurier: number
  //   argile: number
  // }
}

export type Action = {
  choice: number
}

export type GameSession = GameConfiguration & {
  id: string
  players: Player[]
  deck_cartes: { 1: Carte[]; 2: Carte[]; 3: Carte[] }
  age: Age
  turn: number
  waitingOn: number
  actions: Map<number, Action>
}

const storageKey = 'seven-wonders-game-session'
