# Règles du jeu et déroulement d'une partie

Ce document décrit ce que fait le jeu : comment une partie démarre, comment un tour se déroule et ce que voit chaque joueur. Pour l'organisation du code, voir [architecture.md](architecture.md) ; pour les routes, voir [api.md](api.md).

## Paramètres d'une partie

Le créateur choisit les paramètres avant de démarrer.

| Paramètre         | Valeurs                            | Remarque                                                                                     |
| ----------------- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| Nombre de joueurs | de 3 à 7                           | vérifié par le serveur (`MIN_PLAYERS`, `MAX_PLAYERS`) et sera ajouter version pour 2 joueurs |
| Extensions        | liste de noms, éventuellement vide | **TODO** Définir et programmer les extensions, pour l'instant uniquement Base                |

## Démarrage

1. Le créateur choisit les paramètres et clique sur « Démarrer la partie ».
2. Le serveur crée la partie : un identifiant, un joueur par place (numérotés de 1 à N, chacun avec son token) et le paquet de cartes, tiré par `creerCartes(nombre de joueurs)`.
3. Le paquet est organisé en trois âges (1, 2 et 3). Il reste sur le serveur.
4. Le créateur reçoit un lien par joueur et l'envoie à chacun. Il est lui-même le joueur 1.
5. Chaque joueur ouvre son lien et arrive sur sa page de jeu.

Une seule partie existe à la fois : en créer une nouvelle remplace l'ancienne.

## Les cartes

Le type `Carte` est une classe dont les attributs sont :

- un identifiant unique,
- l'age auquel elle appartient (1 | 2 | 3),
- son nom,
- sa couleur qui dépend de son type,
- son cout (une liste de ressources et potentiellement le nom d'une carte parent)

Plusieurs classes sont définies par héritage à cette classe, chacune correspondant à un type de cartes. Ces classes ajoutent des attribut et permettent de spécifier la méthode `gain` qui dépend du type.
|Classe enfant de `Carte` |Attribut supplémentaire |Gain |
| --- | --- | --- |
|CarteMatierePremiere|`gain1`, `quantite1`, `gain2`, `quantite2`|Ressource(s) |
|CarteProduitManufacture| `gain`|Ressource|
|CarteCivil| `gain`|Points de victoire |
|CarteMilitaire| `bouclier`|Bouclier(s)|
|CarteScientifique| `symbole`|Symbole scientifique|
|CarteCommerciale| `gain`|Dépend de la carte|
|CarteGuilde| `gain`|Dépend de la carte|

## Déroulement d'un tour

Les joueurs jouent **en même temps**. Il n'y a pas d'ordre de passage.

| Étape | Ce qui se passe                                                        |
| ----- | ---------------------------------------------------------------------- |
| 1     | chaque joueur voit sa propre vue, en phase `choosing`                  |
| 2     | un joueur choisit une action : son navigateur envoie `POST /game/play` |
| 3     | le serveur enregistre l'action. Ce joueur passe en phase `waiting`     |
| 4     | le serveur prévient tous les joueurs : `waitingFor` diminue            |
| 5     | quand tous les joueurs ont joué, le serveur résout le tour             |
| 6     | le tour augmente de 1, les actions enregistrées sont effacées          |
| 7     | tous les joueurs repassent en phase `choosing` avec leur nouvelle vue  |

## Résolution d'un tour

**TODO**

## Ce que voit chaque joueur

**TODO**
C'est la fonction `viewFor(game, playerId)` qui décide de ce que contient chaque vue. Pour ajouter une information visible, il suffit de l'ajouter à `viewFor` et au type `PlayerView`.

## Fin de partie

**TODO**

## Cas particuliers

| Situation                                      | Comportement actuel                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Un joueur recharge sa page                     | le serveur lui renvoie sa vue actuelle dès la reconnexion                                        |
| Un joueur ferme son onglet                     | sa connexion est retirée ; il retrouvera sa vue en rouvrant son lien                             |
| Le réseau d'un joueur coupe                    | le navigateur se reconnecte automatiquement et reçoit la vue actuelle                            |
| Le serveur redémarre                           | la partie est perdue ; les anciens liens renvoient `401` ou `404`                                |
| Un joueur rouvre le lien d'une ancienne partie | le serveur refuse son token ; le front efface son badge et le renvoie vers la création de partie |
| Un joueur ne joue jamais                       | le tour reste bloqué                                                                             |
