import { Router } from 'express'
import { GameSession, Player } from '../game/types'
import { getGame } from '../store'
import { playAction } from '../game/saveAction'
import { Action, TurnResult } from '../../../shared/typesGame'
import { broadcast, broadcastEvent } from '../sse'
import { viewFor } from '../game/views'

const router = Router()

function parseSelection(body: unknown): Action | null {
  if (typeof body !== 'object' || body === null) return null
  const { choice } = body as { choice: number }

  if (typeof choice !== 'number' || !Number.isInteger(choice)) return null

  return { choice }
}

// POST /game/play
router.post('/play', (req, res) => {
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
    broadcastEvent('waiting', { waitingFor: resultAction.waitingFor })
  } else {
    broadcast(game)
  }

  res.status(204).end
})

export default router
