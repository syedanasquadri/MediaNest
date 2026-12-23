import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/models", () => import("./helpers/fake-models"));
const { resetAll } = await import("./helpers/fake-models");
const { api, signedIn } = await import("./helpers/app");
const { randomHash } = await import("../src/utils");

beforeEach(resetAll);

describe("share links", () => {
    it("are long, URL-safe and different every time", () => {
        const hashes = new Set(Array.from({ length: 200 }, () => randomHash()));
        expect(hashes.size).toBe(200);
        for (const hash of hashes) expect(hash).toMatch(/^[A-Za-z0-9_-]{22}$/);
    });

    it("are created through the API with the new format", async () => {
        const client = api();
        const token = await signedIn(client, "anas");
        const res = await client.post("/api/v1/brain/share").set("Authorization", token).send({ share: true }).expect(200);
        expect(res.body.hash).toMatch(/^[A-Za-z0-9_-]{22}$/);
    });
});

describe("link previews", () => {
    it("need a signed-in user", async () => {
        await api().get("/api/v1/preview").query({ url: "https://example.com" }).expect(403);
    });

    it("refuse private and non-web addresses without fetching them", async () => {
        const client = api();
        const token = await signedIn(client, "anas");
        const fetchSpy = vi.spyOn(globalThis, "fetch");
        for (const url of ["http://127.0.0.1:27017", "http://localhost/admin", "http://169.254.169.254/latest/meta-data", "http://[::1]/", "http://10.0.0.5/"]) {
            const res = await client.get("/api/v1/preview").set("Authorization", token).query({ url });
            expect(res.status, url).toBe(400);
        }
        await client.get("/api/v1/preview").set("Authorization", token).query({ url: "file:///etc/passwd" }).expect(400);
        expect(fetchSpy).not.toHaveBeenCalled();
        fetchSpy.mockRestore();
    });
});
