# Template SDK TypeScript

Base pour créer un SDK HTTP TypeScript, inspirée d'aurion-sdk et de template-cloudflare-svelte. Elle fournit un client Fetch, des builds ESM et CommonJS avec déclarations TypeScript, des tests Bun et une CI GitHub Actions. Le paquet est privé par défaut.

## Démarrage

Copiez ce dossier dans un nouveau dépôt, puis suivez [SETUP.md](SETUP.md) pour personnaliser le SDK.

```sh
bun install
bun run lint
bun run format:check
bun run check
bun run test
bun run build
```

Bun est requis pour le développement et le build. Le SDK utilise les API standard `fetch`, `URL`, `Headers` et `Response` : vérifiez leur disponibilité dans l'environnement ciblé ou injectez une implémentation de `fetch`.

## Client HTTP

```ts
import { ApiError, Client } from "template-sdk";

const client = new Client({
	baseUrl: "https://api.example.com/v1/",
	headers: { Authorization: `Bearer ${token}` },
});

try {
	const item = await client.request<{ id: string }>("items/123");
	await client.request<void>("items/123", { method: "DELETE" }); // réponse 204
} catch (error) {
	if (error instanceof ApiError) console.error(error.response.status);
	else throw error;
}
```

`request<T>(path, init)` accepte les options de `fetch` (méthode, corps, signal, en-têtes). Les en-têtes de la requête remplacent ceux du client. Les chemins sont résolus relativement à `baseUrl`, y compris quand ils commencent par `/` ; une URL d'une autre origine est refusée. Les réponses réussies sont interprétées en JSON, sauf pour HEAD, 204 et 205 qui retournent `undefined`. Le type `T` décrit la réponse attendue sans la valider à l'exécution. Sérialisez les corps JSON et définissez leur `Content-Type` selon l'API ciblée.

Une réponse HTTP non réussie déclenche `ApiError`, dont `response` permet de lire le statut et le corps. Les erreurs réseau, d'annulation et de décodage JSON sont propagées telles quelles. Aucune nouvelle tentative n'est effectuée automatiquement.

## Structure

- `src/client.ts` : client HTTP et erreur associée, à adapter au service ciblé.
- `src/index.ts` : point d'entrée public.
- `src/index.test.ts` : tests du client sans appel réseau.
- `build.ts` : production des fichiers ESM, CommonJS et des types dans `dist/`.
- `SETUP.md` : personnalisation et préparation à la publication.
- `.github/workflows/ci.yml` : contrôles automatiques.

## Contribution et sécurité

Consultez [CONTRIBUTING.md](CONTRIBUTING.md) avant de proposer un changement et [SECURITY.md](SECURITY.md) pour signaler une vulnérabilité de façon privée.
