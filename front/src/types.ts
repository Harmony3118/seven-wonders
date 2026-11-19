export type GameConfiguration = {
  playerCount: number
  extensions: string[]
}

export type CreateGameResponse = {
  players: { playerId: number; token: string }[]
}

export type Identity = { token: string }

export type Card = {
  id: number
  name: string
  color: string
}

export type PlayerView = {
  // gameId: string
  playerId: number
  // playerCount: number
  // extensions: string[]
  selectedCards: Card[]
  handGame: Card[]
}
