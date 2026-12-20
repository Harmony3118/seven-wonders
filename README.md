# Seven wonders - Multijoueurs

Jeu de cartes et de stratégie créé par Antoine Bauza.
**"Prenez la tête de l'une des sept grandes cités du monde antique et laissez votre empreinte dans l'histoire des civilisations."**

## Fonctionnement en bref

## Prérequis

## Installation

Rien pour l'instant

## Lancement

- dans `.../back/`: `npm run dev`
- dans `.../front/`: `npm run dev`

## Jouer à plusieurs

Une fois la partie créée, un lien est crée pour chaque joueur et une métode SSE est mise en plce pour écouter en continue le back et définir quand tous les joueurs ont joués.

## Structure du dépot

```
seven-wonders
├── back
|   └── src
|       ├── game
|       └── routes
├── front
|   └── src
|       ├── assets
|       ├── components
|       ├── router
|       ├── services
|       ├── stores
|       └── views
└── shared
```

## Pour aller plus loin

La documentation complête de ce projet se trouve dans le dossier [./docs/](./docs/) :

- [regles-du-jeu.md](./docs/regles-du-jeu.md)
- [architecture.md](./docs/architecture.md)
- [api.md](./docs/api.md)
- [deploiment.md](./docs/deploiment.md)
