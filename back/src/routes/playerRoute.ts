import { Router } from 'express'
import { getGame } from '../store'
import { getHandGame } from '../game/getHandGame'
// import { getPlayerId } from '../game/playerInfo'

const router = Router()

router.get('/playerData', (req, res) => {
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

  const handGame = getHandGame(player.id)

  res.json({ playerId: player.id, selectedCards: [], handGame: handGame })
})

export default router
