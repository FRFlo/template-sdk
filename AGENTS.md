# Instructions du projet

- Utiliser Bun pour les dépendances et les scripts.
- Garder l'API publique explicite dans `src/index.ts` et préserver sa compatibilité lors des changements.
- Tester les comportements significatifs, y compris les erreurs aux frontières externes.
- Ne pas inclure de secrets dans le dépôt ; utiliser des variables d'environnement pour les tests qui en nécessitent.
- Avant livraison, exécuter `bun run lint`, `bun run format:check`, `bun run check`, `bun run test` et `bun run build`.
- Pour personnaliser ce template, suivre `SETUP.md`.
