import type { GameSession } from './game/types'

let currentGame: GameSession | null = null

export const getGame = () => currentGame
export const setGame = (game: GameSession) => { currentGame = game }
