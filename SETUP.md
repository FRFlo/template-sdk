# Personnaliser le template

Ce guide s'adresse aux personnes et aux assistants qui créent un SDK à partir de ce dépôt. Si les informations ne sont pas déjà connues, demander le nom du paquet, sa description, le service ciblé, les environnements d'exécution à prendre en charge et les besoins d'authentification avant d'implémenter le SDK.

1. Copier le template dans un nouveau dépôt et installer les dépendances avec `bun install`.
2. Modifier le nom, la version et la description dans `package.json`. Ajouter les métadonnées utiles (licence, dépôt, auteur) selon le projet. Retirer `private` uniquement lorsque le paquet est prêt à être publié.
3. Adapter `Client`, sa méthode de requête et ses tests aux conventions de l'API, puis ajouter les méthodes métier du SDK. Exporter les fonctions et types publics depuis `src/index.ts` ; ajouter des points d'entrée au build et à `exports` seulement si nécessaire.
4. Documenter l'installation, la configuration, les environnements compatibles, les erreurs et des exemples réels dans le README. Ne jamais enregistrer d'identifiants dans le dépôt.
5. Vérifier la compatibilité des dépendances et du code produit avec les environnements visés. Le template construit des modules ESM et CommonJS ainsi que les déclarations TypeScript ; Bun est nécessaire au développement, pas nécessairement à l'exécution du paquet.
6. Exécuter `bun run lint`, `bun run format:check`, `bun run check`, `bun run test` et `bun run build`. Vérifier le contenu de l'archive avec `bun pm pack --dry-run` avant publication.
