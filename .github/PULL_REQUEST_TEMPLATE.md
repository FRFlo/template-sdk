<!--
Le titre de la pull request DOIT respecter la convention Conventional Commits :
<type>(<scope optionnel>): <description>

Exemples :
- feat(client): ajouter une méthode de récupération
- fix(client): corriger la gestion des erreurs
- refactor: simplifier le traitement des réponses
- test: couvrir les erreurs réseau
- chore(deps): mettre à jour les dépendances
-->

## Type de changement

- [ ] `feat:` Nouvelle fonctionnalité
- [ ] `fix:` Correction de bogue
- [ ] `refactor:` Refactorisation de code
- [ ] `docs:` Documentation
- [ ] `test:` Ajout ou modification de tests
- [ ] `chore:` Maintenance ou configuration
- [ ] `build:` Dépendances ou chaîne de compilation

## Résumé

<!-- Décrivez les changements et leur objectif. -->

## Vérifications

- [ ] Le titre de la PR suit la spécification Conventional Commits
- [ ] Les commits sont atomiques et auto-suffisants
- [ ] La branche est rebasée sur `main` (aucun commit de merge intermédiaire)
- [ ] Tests ajoutés/mis à jour si nécessaire
- [ ] `bun run lint`
- [ ] `bun run format:check`
- [ ] `bun run build`
- [ ] `bun run check`
- [ ] `bun run test`
