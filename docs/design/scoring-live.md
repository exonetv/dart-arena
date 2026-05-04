# Design Doc: Scoring Live des Matchs

## Objectifs (Goals)
Implémenter un système de scoring en temps réel pour les tournois de fléchettes, supportant les modes 301, 501 et Cricket. L'interface doit être optimisée pour mobile et tablette avec une saisie rapide et un retour visuel immédiat.

## Contexte (Context)
Le système actuel gère les tournois et les matchs, mais n'a pas de logique de scoring granulaire. Les scores sont actuellement mis à jour manuellement au niveau global (legs won). Il manque une interface interactive pour les marqueurs (scorers).

## Approches Envisagées

### Approche A : Synchronisation Temps Réel via WebSockets (Zustand + Socket.io)
- **Logique** : Le moteur de score tourne côté client dans un store Zustand. Chaque action (touche pressée, validation) est envoyée via Socket.io au serveur.
- **Persistance** : Le serveur sauvegarde l'état en base de données à chaque fin de tour ou de leg.
- **Pros** : Instantané, feedback ultra-rapide, idéal pour le live.
- **Cons** : Dépendance forte à la connexion WebSocket, gestion des reconnexions nécessaire.

### Approche B : Server Actions + Optimistic Updates
- **Logique** : Utilisation des Server Actions de Next.js pour chaque validation de score.
- **Feedback** : `useOptimistic` pour mettre à jour l'UI instantanément. Socket.io utilisé uniquement pour diffuser aux spectateurs.
- **Pros** : Standard Next.js, plus résilient aux coupures réseaux temporaires.
- **Cons** : Moins fluide que le WebSocket pur pour une saisie effrénée.

## Solution Proposée
Nous allons partir sur l'**Approche A** (Zustand + Socket.io) avec une **saisie du total par volée** pour une rapidité maximale.

### Interface Utilisateur (UX)
- **Pavé numérique géant** (0-9 + 'Clear' + 'Enter').
- **Boutons de raccourcis** pour les scores fréquents (26, 41, 45, 60, 81, 100, 140, 180).
- **Mode Cricket** : Grille de boutons (15-20 + Bull) avec multi-tap (x1, x2, x3).

### Structure des données (Modifications Schema)
- Ajout d'une table `MatchLeg` pour suivre chaque manche.
- Ajout d'une table `ScoreAction` pour l'historique et l'annulation (undo).

### Interface Utilisateur
- NumPad géant pour 301/501.
- Grille interactive pour le Cricket.
- Barre de progression live.
- Historique défilant sur le côté/bas.

## Compromis (Trade-offs)
Le choix de Socket.io pour la saisie directe privilégie l'expérience utilisateur "bord de terrain" au détriment d'une architecture purement REST/Actions qui serait plus simple mais moins réactive.
