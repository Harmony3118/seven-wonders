import type { PlayerView, GameConfiguration, Action, TurnResult } from './../../../shared/typesGame'
import type { CreateGameResponse } from '@/types'

const BASE = import.meta.env.VITE_API_URL

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res: Response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `Erreur serveur (${res.status})`)
  }
  return res.json()
}

export function createGameRequest(config: GameConfiguration) {
  return request<CreateGameResponse>('/game', {
    method: 'POST',
    body: JSON.stringify(config),
  })
}

export function fetchView(token: string) {
  return request<PlayerView>('/game/playerData', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function saveActionRequest(token: string, action: Action) {
  return request<TurnResult>('/game/action', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(action),
  })
}
