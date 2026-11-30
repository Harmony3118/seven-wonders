import type { GameSession } from './game/types'

let currentGame: GameSession | null = null

export const getGame = (): GameSession | null => currentGame
export const setGame = (game: GameSession) => { currentGame = game }
