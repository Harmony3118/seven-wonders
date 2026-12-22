import type { Response } from 'express'
import type { GameSession } from './game/types'
import { viewFor } from './game/views'

const clients = new Map<number, Response>()

export function subscribe(playerId: number, res: Response) {
  clients.get(playerId)?.end()
  clients.set(playerId, res)
}

export function unsubscribe(playerId: number, res: Response) {
  if (clients.get(playerId) === res) clients.delete(playerId)
}

export function send(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

export function broadcast(game: GameSession) {
  for (const [playerId, res] of clients) {
    send(res, 'view', viewFor(game, playerId))
  }
}

export function broadcastEvent(event: string, data: unknown) {
  for (const [playerId, res] of clients) {
    send(res, event, data)
  }
}
