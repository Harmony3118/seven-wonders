# Etape de jeu

## V0 - Pioche de carte

### Description

Dans un premier temps, il faut faire quelque de simple, voir très simple.
On peut commencer par définir le nombre de joueurs de la partie. Sur une première page , on regroupe toute les options de la partie (nb joueurs, extensions, distribution des plateaux, hasard ou choix, et autres...)
Ensuite le jeu consiste à sélectionner une carte parmi un paquet, en affichant sur la page le nom (ou numéro) du joueur. Un fois qu'on peut sélectionner un carte, il faut mettre en place les différents paquets et la transmission de paquets.

### Étapes

- [x] Page d'accueil
  - [x] Nombre de joueurs
  - [x] Extension à sélectionner
  - [x] Bouton lancer la partie
- [ ] Principe de jeu
  - [x] Définir les propriétés d'une carte (dans une class)
    - [x] Age
    - [x] Nom
    - [x] Type (ressources primaire, ressources secondaires, commerciales, culturelles, scientifiques, guildes) + couleur
    - [x] Prix (Ressource(s) ou carte spécifique)
    - [x] Apport(s)
  - [x] Sans-doute définir une sous-class pour chaque type de carte => apports spécifique
  - [x] Liste de toutes les cartes
  - [x] Paquet de cartes (class pour un paquet ?)
    - [x] Définir les cartes du jeu en fonction du nombre de joueurs
    - [x] Créer les n paquets
    - [x] Retirer une carte lorsque sélectionnée
    - [x] Paquet vide lorsque n == 1
  - [ ] Sous-class pour diff paquet distribution et cartes sélectionnés
    - [ ] Pour carte sélectionnée, on peut pas voir 2 fois la même carte
- [x] Page de jeu
  - [x] Afficher les cartes du paquet
  - [x] Afficher le nom de la carte sélectionnée
  - [x] Afficher le nom/numéro du joueur en cours
  - [x] Afficher les cartes déjà sélectionnées
  - [x] Mise en page générale, agensement

## V1 - Action des cartes

- [ ] Calculer score de chaque catégorie
- [ ] Contabiliser les ressources
  - [ ] Ressources uniques
  - [ ] Ressouces doubles
  - [ ] Ressources au choix
- [ ] Appliquer les actions des cartes individuels
  - [ ] Civilisation
  - [ ] Militaire
  - [ ] Scientifique
  - [ ] Commercial
- [ ] Afficher l'état de la partie d'un joueur
  - [ ] Ressources
  - [ ] Boucliers
  - [ ] Pts totaux actuels ?
  - [ ] Positionnement général
- [ ] Affichage des cartes
  - [ ] Types
  - [ ] Nom
  - [ ] Ressources
  - [ ] Gains

## V2 - Développer sa merveille

### Etapes

- [ ] Définir les plateaux

- [ ] Sélection plateaux
  - [ ] Pour le choix = sélection du plateau par joueur
  - [ ] Pour le choix au hasard
- [ ] Ajout des pièces de monnaies
- [ ] Vérification des couts (est-ce qu'on a les ressources ou est ce qu'on a la carte parent)

- [ ] Appliquer les effets des cartes commerces sur la merveille
- [ ] Affichage général
  - [ ] Plateau au moment du choix
  - [ ] Plateau du joueur
    - [ ] Ressource produite
    - [ ] Etape de merveilles
      - [ ] 3 ages
      - [ ] Ressources à payer
      - [ ] Gain
  - [ ] Ressources : pièces

## V3 - Les échanges

### Etapes

- [ ] Acheter des ressources aux voisins

- [ ] Vérifier les resssources des voisins
- [ ] Appliquer les effets des cartes commerces sur les voisins
- [ ] Appliquer les effets des cartes guildes
