import type { PlayerView } from '../../../shared/typesGame'

const BASE = import.meta.env.VITE_API_URL

type Handlers = {
  onView: (view: PlayerView) => void
  onWaiting: (waiting: { waitingFor: number }) => void
  onOpen?: () => void
  onError?: () => void
}

export function subscribeToGame(token: string, handlers: Handlers) {
  const source = new EventSource(`${BASE}/game/events?token=${encodeURIComponent(token)}`)

  source.onopen = () => handlers.onOpen?.()
  source.onerror = () => handlers.onError?.()
  source.addEventListener('view', (event) => {
    handlers.onView(JSON.parse((event as MessageEvent).data))
  })
  source.addEventListener('waiting', (event) => {
    handlers.onWaiting(JSON.parse((event as MessageEvent).data))
  })

  return () => source.close()
}
