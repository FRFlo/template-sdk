/** Configuration partagée par les requêtes d'un client. */
export interface ClientOptions {
	/**
	 * URL HTTP(S) absolue du service, sans paramètres de requête ni fragment.
	 * Son chemin est traité comme un répertoire, même sans `/` final.
	 * Exemple : `https://api.example.com/v1`.
	 */
	baseUrl: string;
	/** En-têtes par défaut ; ceux d'une requête individuelle prennent priorité. */
	headers?: HeadersInit;
	/**
	 * Fonction Fetch à utiliser à la place de `globalThis.fetch`.
	 * Utile pour les tests ou les environnements fournissant leur propre implémentation.
	 */
	fetch?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
}

/**
 * Erreur produite lorsqu'une réponse HTTP possède un statut non réussi.
 *
 * La réponse reste accessible pour consulter son statut, ses en-têtes ou son corps.
 * Les erreurs réseau, d'annulation et de lecture JSON ne sont pas encapsulées.
 */
export class ApiError extends Error {
	/**
	 * Crée une erreur à partir de la réponse HTTP reçue.
	 * @param response Réponse non réussie dont le corps n'a pas encore été consommé.
	 */
	constructor(public readonly response: Response) {
		super(`HTTP ${response.status} ${response.statusText}`.trim());
		this.name = "ApiError";
	}
}

/**
 * Client HTTP JSON à adapter aux conventions du service ciblé.
 *
 * Les en-têtes et l'URL de base sont propres à chaque instance. Les requêtes
 * utilisent Fetch et n'effectuent aucune nouvelle tentative automatiquement.
 *
 * @example
 * ```ts
 * const client = new Client({ baseUrl: "https://api.example.com/v1/" });
 * const item = await client.request<{ id: string }>("items/123");
 * ```
 */
export class Client {
	private readonly baseUrl: URL;
	private readonly headers: Headers;
	private readonly fetchFn: (
		input: string | URL | Request,
		init?: RequestInit,
	) => Promise<Response>;

	/**
	 * Initialise le client et copie les en-têtes par défaut.
	 * @param options URL du service, en-têtes et fonction Fetch facultative.
	 * @throws {TypeError} Si l'URL est invalide, non HTTP(S), ou contient une query ou un fragment.
	 */
	constructor(options: ClientOptions) {
		this.baseUrl = new URL(options.baseUrl);
		if (
			!["http:", "https:"].includes(this.baseUrl.protocol) ||
			this.baseUrl.search ||
			this.baseUrl.hash
		) {
			throw new TypeError("baseUrl doit être une URL HTTP(S) sans query ni fragment");
		}
		if (!this.baseUrl.pathname.endsWith("/")) this.baseUrl.pathname += "/";
		this.headers = new Headers(options.headers);
		this.fetchFn = options.fetch ?? globalThis.fetch;
	}

	/**
	 * Envoie une requête et interprète une réponse réussie comme du JSON.
	 *
	 * Le chemin est résolu relativement au chemin de `baseUrl`, même s'il
	 * commence par `/`. Une URL absolue de même origine est acceptée ; une URL
	 * d'une autre origine est refusée avant l'appel à Fetch. Les en-têtes de
	 * `init` remplacent ceux du client. Les options Fetch, dont `signal`, sont
	 * transmises sans modification ; le corps et son `Content-Type` doivent être
	 * préparés par l'appelant.
	 *
	 * Les réponses HEAD et les statuts 204 et 205 renvoient `undefined` : utiliser
	 * `void` comme type de retour lorsqu'une réponse sans contenu est attendue.
	 * Les autres réponses réussies doivent contenir du JSON valide. `T` est une
	 * indication de type uniquement : aucune validation des données n'est effectuée.
	 *
	 * @typeParam T Forme attendue du JSON, ou `void` pour une réponse sans contenu.
	 * @param path Chemin, avec éventuellement une query, ou URL de même origine.
	 * @param init Options Fetch propres à la requête ; les en-têtes surchargent ceux du client.
	 * @returns Le JSON interprété comme `T`, ou `undefined` pour une réponse sans contenu.
	 * @throws {TypeError} Si l'URL est invalide ou ne partage pas l'origine du client.
	 * @throws {ApiError} Si le statut HTTP indique une erreur ; la réponse est accessible sur l'erreur.
	 * @throws Les erreurs de Fetch et de décodage JSON sont propagées sans transformation.
	 *
	 * @example
	 * ```ts
	 * const item = await client.request<{ id: string }>("items", {
	 *   method: "POST",
	 *   headers: { "Content-Type": "application/json" },
	 *   body: JSON.stringify({ name: "Exemple" }),
	 * });
	 * ```
	 */
	async request<T>(path: string, init: RequestInit = {}): Promise<T> {
		const url = new URL(path.replace(/^\/+/, ""), this.baseUrl);
		if (url.origin !== this.baseUrl.origin)
			throw new TypeError("L'URL doit appartenir à la même origine que baseUrl");
		const headers = new Headers(this.headers);
		new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		const response = await this.fetchFn(url, { ...init, headers });
		if (!response.ok) throw new ApiError(response);
		if (response.status === 204 || response.status === 205 || init.method?.toUpperCase() === "HEAD")
			return undefined as T;
		return (await response.json()) as T;
	}
}
