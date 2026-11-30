import { Router } from 'express'
import { GameSession, Player } from '../game/types'
import { getGame } from '../store'
import { getHandGame } from '../game/getHandGame'
import { saveAction } from '../game/saveAction'
import { FrontCard } from '../../../shared/typesCard'
import { Action, TurnResult } from '../../../shared/typesGame'
// import { getPlayerId } from '../game/playerInfo'

const router = Router()

router.get('/playerData', (req, res) => {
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

  const handGame: FrontCard[] = getHandGame(player.id)

  res.json({ playerId: player.id, selectedCards: [], handGame: handGame })
})

function parseSelection(body: unknown): Action | null {
  if (typeof body !== 'object' || body === null) return null
  const { choice } = body as { choice: number }

  if (typeof choice !== 'number' || !Number.isInteger(choice)) return null

  return { choice }
}

// POST /game/action
router.post('/action', (req, res) => {
  const action: Action | null = parseSelection(req.body)
  if (!action) {
    res.status(400).json({ error: 'Choix non conforme' })
    return
  }

  const token: string | undefined = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    // todo vérifier code erreur
    res.status(409).json({ error: 'Token inexistant' })
  }

  console.log('ok on est dans la requete')
  const resultAction: TurnResult = saveAction(token as string, action as Action)

  res.status(201).json(resultAction)
})

export default router
