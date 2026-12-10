import { expect, test } from "bun:test";
import { ApiError, Client } from "./index";

test("construit la requête et fusionne les en-têtes", async () => {
	let captured: Request | undefined;
	const client = new Client({
		baseUrl: "https://example.com/api",
		headers: { authorization: "Bearer token", "x-test": "default" },
		fetch: async (input, init) => {
			captured = new Request(input, init);
			return Response.json({ id: 1 });
		},
	});
	expect(
		await client.request<{ id: number }>("/items?limit=1", { headers: { "x-test": "override" } }),
	).toEqual({ id: 1 });
	expect(captured?.url).toBe("https://example.com/api/items?limit=1");
	expect(captured?.headers.get("authorization")).toBe("Bearer token");
	expect(captured?.headers.get("x-test")).toBe("override");
});

test("expose la réponse HTTP en cas d'erreur", async () => {
	const client = new Client({
		baseUrl: "https://example.com",
		fetch: async () => new Response("introuvable", { status: 404 }),
	});
	try {
		await client.request("items");
		throw new Error("Une erreur était attendue");
	} catch (error) {
		expect(error).toBeInstanceOf(ApiError);
		expect((error as ApiError).response.status).toBe(404);
		expect(await (error as ApiError).response.text()).toBe("introuvable");
	}
});

test("accepte une réponse sans contenu", async () => {
	const client = new Client({
		baseUrl: "https://example.com",
		fetch: async () => new Response(null, { status: 204 }),
	});
	expect(await client.request<void>("items")).toBeUndefined();
});

test("refuse une URL externe avant de transmettre les en-têtes", async () => {
	let called = false;
	const client = new Client({
		baseUrl: "https://example.com",
		fetch: async () => {
			called = true;
			return new Response();
		},
	});
	await expect(client.request("https://other.example/items")).rejects.toThrow(TypeError);
	expect(called).toBe(false);
});

test("propage les erreurs réseau et les erreurs JSON", async () => {
	const networkError = new Error("network");
	const networkClient = new Client({
		baseUrl: "https://example.com",
		fetch: async () => {
			throw networkError;
		},
	});
	await expect(networkClient.request("items")).rejects.toBe(networkError);
	const jsonClient = new Client({
		baseUrl: "https://example.com",
		fetch: async () => new Response("invalid"),
	});
	await expect(jsonClient.request("items")).rejects.toThrow();
});
