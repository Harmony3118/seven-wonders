export type CreateGameResponse = {
  players: { playerId: number; token: string }[]
}

export type Identity = { token: string }
