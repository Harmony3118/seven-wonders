import { Router } from 'express'
import type { GameConfiguration } from '../../../shared/typesGame'
import type { GameSession } from '../game/types'
import { createGame } from '../game/createGame'
import { getGame, setGame } from '../store'
import { send, subscribe, unsubscribe } from '../sse'
import { viewFor } from '../game/views'

/**
 * POST /game
 * GET /game/events?token=...
 */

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

// GET /game/events?token=...
router.get('/events', (req, res) => {
  const game: GameSession | null = getGame()
  if (!game) {
    res.status(404).json({ error: 'Partie introuvable' })
    return
  }

  console.log('events game charge')

  const token: string | undefined =
    typeof req.query.token === 'string' ? req.query.token : undefined
  const player = game.players.find((p) => p.token === token)
  if (!player) {
    res.status(401).json({ error: 'Token invalide' })
    return
  }

  console.log('events player charge')

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  })
  res.flushHeaders()

  console.log('events set ok')

  subscribe(player.id, res)
  send(res, 'view', viewFor(game, player.id))

  console.log('events subscribe ok')

  const ping = setInterval(() => res.write(': ping\n\n'), 25000)

  req.on('close', () => {
    clearInterval(ping)
    unsubscribe(player.id, res)
  })
})

export default router
