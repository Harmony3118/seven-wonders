export type FrontCard = {
  id: number
  name: string
  color: string
}

export type GameConfiguration = {
  playerCount: number
  extensions: string[]
}

export type PlayerView = {
  // gameId: string
  playerId: number
  // playerCount: number
  // extensions: string[]
  selectedCards: FrontCard[]
  handGame: FrontCard[]
}

export type TurnResult = {
  turnResolved: boolean
  ageEnded: boolean
  gameEnded: boolean
}

export type Action = {
  choice: number
}
