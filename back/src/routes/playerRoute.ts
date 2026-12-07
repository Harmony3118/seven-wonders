import { Router } from 'express'
import { GameSession, Player } from '../game/types'
import { getGame } from '../store'
import { playAction } from '../game/saveAction'
import { Action, TurnResult } from '../../../shared/typesGame'
import { broadcast } from '../sse'
import { viewFor } from '../game/views'

/**
 * POST /game/action
 */

const router = Router()

function parseSelection(body: unknown): Action | null {
  if (typeof body !== 'object' || body === null) return null
  const { choice } = body as { choice: number }

  if (typeof choice !== 'number' || !Number.isInteger(choice)) return null

  return { choice }
}

// POST /game/action
router.post('/action', (req, res) => {
  const game: GameSession | null = getGame()
  if (!game) {
    res.status(404).json({ error: 'Partie introuvable' })
    return
  }

  const token: string | undefined = req.headers.authorization?.replace('Bearer ', '')
  const player: Player | undefined = game.players.find((p) => p.token === token)
  if (!player) {
    res.status(401).json({ error: 'Token invalide' })
    return
  }

  const action: Action | null = parseSelection(req.body)
  if (!action) {
    res.status(400).json({ error: 'Choix non conforme' })
    return
  }

  console.log('ok on est dans la requete')
  const resultAction: TurnResult = playAction(game, player, action as Action)
  if (!resultAction.turnResolved) {
    res.status(409).json({ error: 'jsp' })
    return
  }

  broadcast(game)
  res.status(201).json(viewFor(game, player.id))
})

export default router
