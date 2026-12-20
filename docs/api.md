# API du back

Référence des routes du serveur Express. Pour comprendre pourquoi elles sont organisées ainsi, voir [architecture.md](architecture.md).

## Informations générales

| Élément                   | Valeur                                                                   |
| ------------------------- | ------------------------------------------------------------------------ |
| Adresse en développement  | `http://localhost:3000`                                                  |
| Préfixe des routes de jeu | `/game`                                                                  |
| Depuis le front           | `/api/...` (le proxy de Vite retire `/api` et transmet au back)          |
| Format des échanges       | JSON, sauf le flux SSE (texte)                                           |
| Parties                   | une seule, gardée en mémoire (une nouvelle création remplace l'ancienne) |

### Authentification

Il n'y a pas de compte. Chaque joueur possède un **token** généré à la création de la partie. Le serveur retrouve le joueur à partir de ce token : le numéro du joueur n'est jamais envoyé par le front.

| Route                               | Où passe le token                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `POST /game/play`, `GET /game/view` | en-tête `Authorization: Bearer <token>`                                                     |
| `GET /game/events`                  | paramètre d'URL `?token=<token>` (le navigateur ne permet pas d'en-tête avec `EventSource`) |

### Format des erreurs

Toutes les erreurs renvoient un objet JSON :

```json
{ "error": "Message lisible" }
```

| Code | Signification                                              |
| ---- | ---------------------------------------------------------- |
| 400  | requête invalide (données manquantes ou mal formées)       |
| 401  | token absent ou inconnu                                    |
| 404  | aucune partie en cours                                     |
| 409  | action refusée dans l'état actuel (par exemple, déjà joué) |

## Résumé des routes

| Méthode | Chemin         | Rôle                              | Authentification |
| ------- | -------------- | --------------------------------- | ---------------- |
| GET     | `/health`      | vérifier que le serveur répond    | non              |
| POST    | `/game`        | créer une partie                  | non              |
| GET     | `/game/view`   | lire la vue du joueur             | en-tête          |
| POST    | `/game/play`   | envoyer l'action du joueur        | en-tête          |
| GET     | `/game/events` | ouvrir le flux d'événements (SSE) | paramètre d'URL  |

## `GET /health`

Sert à vérifier que le serveur tourne.

**Réponse 200**

```json
{ "ok": true }
```

## `POST /game`

Crée une partie et génère un token par joueur. Remplace la partie précédente, si elle existait : les anciens liens deviennent invalides (401).

**Corps de la requête**

```json
{ "playerCount": 4, "extensions": [] }
```

| Champ         | Type               | Règle          |
| ------------- | ------------------ | -------------- |
| `playerCount` | entier             | entre 3 et 7   |
| `extensions`  | tableau de chaînes | peut être vide |

**Réponse 201**

```json
{
  "players": [
    { "playerId": 1, "token": "9a1c4f7e-..." },
    { "playerId": 2, "token": "b3d2e0a1-..." }
  ]
}
```

Le serveur renvoie un badge par joueur, mais jamais le paquet de cartes ni l'état complet de la partie. Le front fabrique un lien par joueur (`/join/<token>`) et enregistre le badge du joueur 1 pour le créateur.

**Erreurs** : `400` si la configuration est invalide.

**Test sans le front**

```bash
curl -X POST http://localhost:3000/game \
  -H "Content-Type: application/json" \
  -d '{"playerCount":4,"extensions":[]}'
```

## `POST /game/play`

Enregistre l'action du joueur pour le tour en cours. Quand tous les joueurs ont joué, le serveur résout le tour, passe au suivant, puis envoie à chaque joueur connecté sa nouvelle vue par le flux SSE.

Tous les joueurs jouent en même temps : il n'y a pas d'ordre de passage.

**En-tête** : `Authorization: Bearer <token>`

**Corps de la requête**

```json
{ "choice": 2 }
```

| Champ    | Type   | Règle                                                           |
| -------- | ------ | --------------------------------------------------------------- |
| `choice` | nombre | action simplifiée de test, à remplacer par le choix d'une carte |

**Réponse 200** : la `PlayerView` du joueur après son action (`phase` vaut `waiting`, ou une nouvelle étape si c'était la dernière action).

**Erreurs** : `400` action invalide, `401` token invalide, `404` aucune partie, `409` le joueur a déjà joué ce tour.

**Effets de bord** : appelle `broadcast`, ce qui envoie un événement `view` à tous les joueurs connectés.

## `GET /game/events`

Ouvre un flux SSE (Server-Sent Events). La connexion reste ouverte tant que la page de jeu est affichée. Le serveur y écrit uniquement lorsque l'état change.

**Paramètre d'URL** : `token`

**En-têtes de réponse**

```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
X-Accel-Buffering: no
```

**Comportement**

1. Le serveur vérifie le token. En cas d'erreur, il répond en JSON classique (`401` ou `404`), sans ouvrir de flux.
2. Il enregistre la connexion. Un joueur n'a qu'une connexion : une nouvelle remplace l'ancienne.
3. Il envoie **immédiatement** la vue actuelle. Cela couvre l'arrivée sur la page, le rechargement et la reconnexion après une coupure.
4. Il envoie ensuite un événement `view` à chaque changement (un joueur a joué, un tour est résolu).
5. Il envoie un commentaire `: ping` toutes les 25 secondes pour empêcher les proxys de couper une connexion silencieuse.

**Format d'un message**

```
event: view
data: {"playerId":2,"turn":3,"phase":"waiting","waitingFor":1}

```

La ligne vide finale est obligatoire : sans elle, le navigateur n'émet pas l'événement.

| Événement | Contenu                  |
| --------- | ------------------------ |
| `view`    | une `PlayerView` en JSON |

**Reconnexion** : si le réseau coupe, le navigateur se reconnecte automatiquement et reçoit de nouveau la vue actuelle. Si le serveur répond avec une erreur (`401`, `404`, par exemple après un redémarrage du back qui a effacé la partie), le navigateur abandonne : le front doit alors supprimer son badge et renvoyer le joueur vers la création de partie.

**Test sans le front**

```bash
curl -N "http://localhost:3000/game/events?token=TON_TOKEN"
```

## Type `PlayerView`

Ce que reçoit un joueur. Il est construit par `viewFor(game, playerId)` côté back et ne contient jamais l'état complet de la partie.

| Champ        | Type                                    | Description                                                                                               |
| ------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `playerId`   | nombre                                  | numéro du joueur, déduit du token par le serveur                                                          |
| `turn`       | nombre                                  | numéro du tour en cours                                                                                   |
| `phase`      | `'choosing'`, `'waiting'`, `'finished'` | `choosing` : à toi de jouer ; `waiting` : tu as joué, on attend les autres ; `finished` : partie terminée |
| `waitingFor` | nombre                                  | combien de joueurs n'ont pas encore joué                                                                  |

Les champs `turn`, `phase` et `waitingFor` sont les champs cibles. La liste évoluera avec les règles : la main du joueur (`hand`) y sera ajoutée, mais jamais les cartes des autres.

Le type est défini à la main des deux côtés : `back/src/game/views.ts` et `src/types/game.ts` dans le front. Toute modification doit être reportée aux deux endroits.

## Où se trouve le code

| Sujet                                | Fichier                            |
| ------------------------------------ | ---------------------------------- |
| Montage des routes (préfixe `/game`) | `back/src/index.ts`                |
| Routes HTTP                          | `back/src/routes/games.ts`         |
| Registre SSE et `broadcast`          | `back/src/sse.ts`                  |
| Construction des vues                | `back/src/game/views.ts`           |
| Stockage de la partie en mémoire     | `back/src/store.ts`                |
| Appels HTTP depuis le front          | `front/src/services/gameApi.ts`    |
| Connexion SSE depuis le front        | `front/src/services/gameEvents.ts` |
