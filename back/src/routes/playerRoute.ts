import { Router } from 'express'
import { getGame } from '../store'
// import { getPlayerId } from '../game/playerInfo'

const router = Router()

router.get('/playerId', (req, res) => {
  const game = getGame()
  if (!game) {
    res.status(404).json({ error: 'Partie introuvable' })
    return
  }

  const token = req.headers.authorization?.replace('Bearer ', '')
  const player = game.players.find((p) => p.token === token)
  if (!player) {
    res.status(401).json({ error: 'Token invalide' })
    return
  }

  res.json({ playerId: player.id })
})

export default router
