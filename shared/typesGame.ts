export type FrontCard = {
  id: number
  name: string
  type: string
  color: string
}

export type GameConfiguration = {
  playerCount: number
  extensions: string[]
}

export type PlayerView = {
  playerId: number
  selectedCards: FrontCard[]
  handGame: FrontCard[]
  age: number
  waitingFor: number
}

export type TurnResult = {
  turnResolved: boolean
  waitingFor: number
  ageEnded: boolean
  gameEnded: boolean
}

export type Action = {
  choice: number
}
