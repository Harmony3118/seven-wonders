import { Router } from 'express'
import type { GameConfiguration } from '../../../shared/typesGame'
import type { GameSession } from '../game/types'
import { createGame } from '../game/createGame'
import { setGame } from '../store'

const router = Router()

const MIN_PLAYERS = 3
const MAX_PLAYERS = 7

// Vérification des données du front
function parseConfiguration(body: unknown): GameConfiguration | null {
  if (typeof body !== 'object' || body === null) return null
  const { playerCount, extensions } = body as Record<string, unknown>

  if (
    typeof playerCount !== 'number' ||
    !Number.isInteger(playerCount) ||
    playerCount < MIN_PLAYERS ||
    playerCount > MAX_PLAYERS
  ) {
    return null
  }

  if (!Array.isArray(extensions) || !extensions.every((e) => typeof e === 'string')) {
    return null
  }

  return { playerCount, extensions }
}

// POST /game
router.post('/', (req, res) => {
  const config: GameConfiguration | null = parseConfiguration(req.body)
  if (!config) {
    res.status(400).json({ error: 'Configuration invalide' })
    return
  }

  const game: GameSession = createGame(config)
  setGame(game)

  res.status(201).json({
    players: game.players.map((p) => ({ playerId: p.id, token: p.token })),
  })
})

export default router
