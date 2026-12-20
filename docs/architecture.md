# Architecture

Ce document explique comment le projet est organisé et pourquoi. Pour le détail des routes, voir [api.md](api.md) ; pour le déroulement d'une partie, voir [regles-du-jeu.md](regles-du-jeu.md).

## Principe général

Le projet est un jeu de cartes et de stratégie multijoueur. Chaque joueur joue depuis son propre écran, sur son propre ordinateur. Un seul serveur détient la partie et envoie à chacun uniquement ce qu'il a le droit de voir.

Il se compose de deux applications séparées :

| Partie | Technologie                                | Rôle                                                  |
| ------ | ------------------------------------------ | ----------------------------------------------------- |
| Front  | Vue 3, TypeScript, Vite, Pinia, Vue Router | affiche la vue du joueur, envoie ses actions          |
| Back   | Node, Express, TypeScript                  | garde la partie, applique les règles, envoie les vues |

### Schéma des échanges

- Créateur
  - `POST /game`
  - _Back_
    - Crée la partie
    - Génère un token par joueur
  - _Front_
    - Recoit les badges de tous les joueurs
  - Distribut un lien par joueur (`/join/<token>`)
- Joueur
  - `GET /game/events` (SSE)
  - _Back_
    - Enregistre la connexion et la garde ouverte
  - _Front_
    - `event: view` (état actuel)
  - `POST /game/play`
  - _Back_
    - Enregistre l'action
    - Si tous ont joué
      - Résout le tour
      - broadcast : une vue par joueur
    - Sinon : attendre

## Le front

```
front/src/
├── assets/            images, styles globaux
├── components/        composants réutilisables
├── router/            configuration des routes, gardes de navigation
├── services/          communication avec l'extérieur
│   ├── gameApi.ts         appels HTTP (createGame, fetchView, playAction)
│   ├── gameEvents.ts      connexion SSE
│   └── identityStorage.ts lecture et écriture du badge dans le localStorage
├── stores/
│   └── game.ts        état global (Pinia)
├── views/             une page par route
│   ├── NewGameView.vue    formulaire, puis liens à distribuer
│   ├── JoinView.vue       page d'arrivée d'un joueur invité
│   └── PlayerView.vue       page de jeu
├── App.vue
├── main.ts
└── game.ts        types TypeScript (Identity, GameConfigutation)
```

### Règle de séparation

| Couche                    | Peut faire                                   | Ne doit pas faire                        |
| ------------------------- | -------------------------------------------- | ---------------------------------------- |
| `views/` et `components/` | lire le store, appeler ses actions, afficher | appeler `fetch`, toucher au localStorage |
| `stores/`                 | garder l'état, appeler les services          | connaître les détails HTTP ou SSE        |
| `services/`               | communiquer (HTTP, SSE, localStorage)        | utiliser `ref` ou Pinia                  |

### Le store `game`

| Élément                     | Rôle                                                                                    |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `identity`                  | le badge du joueur (`{ token }`), initialisé depuis le localStorage                     |
| `view`                      | la dernière `PlayerView` reçue du serveur                                               |
| `loading`, `error`          | état de chargement et message d'erreur à afficher                                       |
| `connected`                 | état de la connexion SSE                                                                |
| `createGame(config)`        | crée la partie, range le badge du joueur 1, renvoie les badges pour fabriquer les liens |
| `setIdentity(badge)`        | enregistre le badge (store et localStorage)                                             |
| `connect()`, `disconnect()` | ouvre et ferme la connexion SSE                                                         |
| `play(choice)`              | envoie l'action du joueur                                                               |

La variable `stopListening` garde la fonction de fermeture renvoyée par `subscribeToGame`. C'est une variable ordinaire, pas un `ref` : aucun composant n'a besoin de réagir à son changement.

### Flux de l'identité

1. Le créateur remplit le formulaire. `store.createGame()` appelle `POST /game`.
2. Le front affiche un lien par joueur : `<adresse du site>/join/<token>`.
3. Chaque joueur ouvre son lien. `JoinView` lit le token dans l'URL, l'enregistre avec `setIdentity`, puis redirige vers la page de jeu.
4. `GameView` appelle `store.connect()` au montage et `store.disconnect()` au démontage.

## Le back

```
back/src/
├── index.ts            démarre le serveur, monte les routes
├── store.ts            la partie en mémoire (getGame / setGame)
├── sse.ts              registre des connexions SSE et broadcast
├── routes/
│   ├── gameRoute.ts    routes HTTP pour le jeu général : lire la requête, valider, répondre
│   └── playerRoute.ts  routes HTTP les joueurs individuellement : lire la requête, valider, répondre
└── game/
    ├── types.ts        types Player, GameSession
    ├── cartes.json     inventaire de toutes les cartes
    ├── cartes.ts       création des cartes à jouer (creerCartes)
    ├── createGame.ts   création d'une partie
    ├── getHandGame.ts  distribution des cartes
    ├── saveAction.ts   playAction, resolveTurn
    └── views.ts        viewFor : ce que voit chaque joueur
```

### Règle de séparation

- `routes/` ne parle que HTTP : lire la requête, vérifier le token, valider les données, renvoyer la réponse.
- `game/` contient les règles du jeu sans rien connaître d'Express. Une fonction y est testable seule.
- `sse.ts` ne connaît que les connexions ouvertes et la manière de leur écrire.

### Le registre SSE (`sse.ts`)

Une `Map` associe chaque joueur à sa connexion ouverte. `broadcast(game)` parcourt cette table et envoie à chacun **sa propre vue** (`viewFor(game, playerId)`). Il envoie l'état actuel, quel qu'il soit : le même mécanisme sert quand un joueur a joué (`waitingFor` baisse) et quand le tour est résolu (nouvelle étape).

L'ordre dans `POST /game/play` compte : on met d'abord à jour l'état (`playAction`), puis on appelle `broadcast`. Sinon, les joueurs recevraient l'état précédent.

## Configuration

| Réglage        | Où                          | Valeur                                                              |
| -------------- | --------------------------- | ------------------------------------------------------------------- |
| `VITE_API_URL` | `.env` à la racine du front | `/api`                                                              |
| Proxy Vite     | `vite.config.ts`            | `/api` vers `http://localhost:3000`, préfixe retiré                 |
| `server.host`  | `vite.config.ts`            | `true`, pour que les autres ordinateurs du réseau accèdent au front |
| Port du back   | `back/src/index.ts`         | 3000                                                                |
| Port du front  | Vite                        | 5173                                                                |

Le fichier `.env` n'est lu qu'au démarrage de Vite. Il faut redémarrer `npm run dev` après l'avoir modifié.

Les liens d'invitation reprennent l'adresse utilisée par le créateur (`window.location.origin`). Pour que les autres joueurs puissent les ouvrir, le créateur doit utiliser l'adresse réseau de sa machine (par exemple `http://192.168.1.25:5173`) et non `localhost`.

## Les types

Un dossier `shared/` existe pour partager tous les types communs entre le front et le back, principalement les types des objets partagé entre les deux cotés. Le Back a souvent des types plus complets pour chaque objet. Les principaux sont les suivants :

|            | Front | Back              | Shared              |
| ---------- | ----- | ----------------- | ------------------- |
| Le jeu     |       | `GameSession`     | `GameConfiguration` |
| Les cartes |       | `Carte` & enfants | `FrontCard`         |
| Les cartes |       | `Player`          | `PlayerView`        |

## Journal des décisions

### Index

| N°   | Décision                                        |
| ---- | ----------------------------------------------- |
| D-01 | Organisation du front selon les conventions Vue |
| D-02 | Pinia pour l'état partagé                       |
| D-03 | Le serveur est la source de vérité              |
| D-04 | Le front reçoit des vues, jamais la partie      |
| D-05 | SSE plutôt que polling                          |
| D-06 | Une seule partie en mémoire                     |
| D-07 | Token plutôt que numéro de joueur               |
| D-08 | Token dans l'URL pour le flux SSE               |
| D-09 | localStorage uniquement pour le badge           |
| D-10 | Proxy Vite et variable `VITE_API_URL`           |

### D-01 : Organisation du front selon les conventions Vue

- **Contexte** : organisation des fichiers du front, séparations et rôles selon les conventions
- **Choix** : règle de séparation : services/ communique, stores/ garde l'état, views/ et components/ affichent.
- **Raison** : suivre les conventions de create-vue et de l'écosystème Vue, et rendre chaque fichier testable et compréhensible seul.

### D-02 : Pinia pour l'état partagé

- **Contexte** : plusieurs composants doivent lire la même information (identité du joueur, vue courante).
- **Choix** : Pinia, avec des stores écrits en syntaxe "setup" (defineStore('game', () => { ... })).
- **Raison** : c'est le standard de Vue 3, proposé par `npm create vue@3`, avec des outils de débogage dans les DevTools. Le `reactive` d'origine aurait aussi fonctionné.
  > [!IMPORTANT]
  > TODO: revenir là dessus, explorer reactive, pk Pinia est mieux ?

### D-03 : Le serveur est la source de vérité

- **Contexte** : la partie était stockée dans le localStorage du navigateur, avec le paquet de cartes complet. Le jeu doit se jouer depuis plusieurs ordinateurs, et les mains sont secrètes.
- **Choix** : le serveur détient l'état complet. Le front n'a que sa copie d'affichage et envoie des actions.
- **Raison** : le localStorage est enfermé dans un navigateur sur une machine, donc inutilisable pour partager une partie. Garder le paquet dans le navigateur permettrait aussi à n'importe qui de voir les cartes des autres avec les DevTools. Le serveur applique les règles, ce qui évite aussi de pouvoir tricher en modifiant l'état à la main.

### D-04 : Le front reçoit des vues, jamais la partie

- **Contexte** : chaque joueur ne doit voir que ses cartes. Le paquet complet et les tokens des autres ne doivent jamais quitter le serveur.
- **Choix** : deux niveaux de types. Game est l'état complet, côté serveur uniquement. PlayerView est ce que reçoit un joueur, fabriqué par viewFor(game, playerId).
- **Raison** : masquer côté front n'est pas une protection, puisque tout ce qui arrive au navigateur est lisible.

### D-05 : SSE plutôt que polling

- **Contexte** : les joueurs doivent savoir quand le dernier a joué.
- **Choix** : SSE pour les notifications, `POST` pour les actions.
- **Raison** : l'événement est rare et le serveur est le seul à savoir quand il se produit. Le polling aurait fonctionné pour un petit groupe, mais il multiplie les requêtes vides et ajoute un délai.

### D-06 : Une seule partie en mémoire

- **Contexte** : une seule partie à la fois, pas de sauvegarde nécessaire.
- **Choix** : une variable `currentGame`, accessible par `getGame` et `setGame`, et des routes sans identifiant de partie.
- **Raison** : plus simple, moins de code, et rien n'empêche de revenir à une `Map` si le besoin change.

### D-07 : Token plutôt que numéro de joueur

- **Contexte** : le lien d'un joueur doit l'identifier.
- **Choix** : un token aléatoire généré par le serveur, et lui seul dans le lien (`/join/<token>`).
- **Raison** : un numéro se devine. Avec 3 à 7 joueurs, la recherche du joueur par token coûte une comparaison de quelques chaînes, négligeable.

### D-08 : Token dans l'URL pour le flux SSE

- **Contexte** : EventSource, l'objet du navigateur qui ouvre un flux SSE, ne permet pas d'ajouter l'en-tête Authorization.
- **Choix** : token dans l'URL, pour cette seule route. Les autres routes utilisent l'en-tête Authorization: Bearer.
- **Raison** : le plus simple, acceptable pour un projet entre amis.

### D-09 : localStorage uniquement pour le badge

- **Contexte** : le front doit retrouver l'identité du joueur après un rechargement.
- **Choix** : le token seul est conservé ; la partie vit sur le serveur.
- **Raison** : le localStorage est limité à un navigateur sur une machine, donc inutile pour partager une partie entre plusieurs ordinateurs.

### D-10 : Proxy Vite et variable VITE_API_URL

- **Contexte** : le front (port 5173) et le back (port 3000) sont sur des origines différentes, ce qui pose des problèmes de CORS.
- **Choix** : un proxy Vite qui transmet /api/... à http://localhost:3000/... en retirant /api, et VITE_API_URL=/api dans .env.
- **Raison** : le navigateur croit parler à un seul serveur, donc plus de CORS en développement.
