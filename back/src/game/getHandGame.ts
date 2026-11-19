import { Carte } from '../../../shared/types'
import { getGame } from '../store'
import { GameSession } from './types'

export function getHandGame(playerId: number): { id: number; name: string; color: string }[] {
  const gameStore = getGame()
  if (!gameStore) {
    return []
  }

  const nb_carte_tour = 7
  const nb_cartes_totale = 7
  const i_depart = ((playerId + nb_carte_tour) % gameStore.playerCount) * nb_cartes_totale

  // const handGame2: {name: string, color: string} | never[] = [for(i=0; i<nb_carte_tour; i++) {
  //     name: gameStore.deck_cartes[gameStore.age][i_depart + i - 1].nom;
  //     color: gameStore.deck_cartes[gameStore.age][i_depart + i - 1].couleur,
  //     }

  // ]

  const handGame = gameStore.deck_cartes[gameStore.age]
    .slice(i_depart, i_depart + nb_carte_tour)
    .map((carte) => ({
      id: carte.id,
      name: carte.nom,
      color: carte.couleur,
    }))

  return handGame
}
