import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/models", () => import("./helpers/fake-models"));
const { resetAll, ContentModel, ContentChunkModel } = await import("./helpers/fake-models");
const { api, signedIn } = await import("./helpers/app");

beforeEach(resetAll);

async function twoUsers() {
    const client = api();
    const alice = await signedIn(client, "alice");
    const bob = await signedIn(client, "bobby");
    await client.post("/api/v1/content").set("Authorization", alice).send({ title: "Alice's video", link: "https://youtu.be/abcdefghijk", type: "youtube" }).expect(200);
    const id = ContentModel.docs[0]._id;
    await ContentChunkModel.create({ contentId: id, userId: ContentModel.docs[0].userId, text: "chunk" });
    return { client, alice, bob, id };
}

describe("saving content", () => {
    it("only accepts http and https links", async () => {
        const client = api();
        const token = await signedIn(client, "anas");
        for (const link of ["javascript:alert(1)", "data:text/html,hi", "file:///etc/passwd", "not a url"]) {
            await client.post("/api/v1/content").set("Authorization", token).send({ title: "x", link, type: "link" }).expect(400);
        }
        expect(ContentModel.docs).toHaveLength(0);
    });

    it("cleans tags and falls back to a known type", async () => {
        const client = api();
        const token = await signedIn(client, "anas");
        await client.post("/api/v1/content").set("Authorization", token)
            .send({ title: "  Post  ", link: "https://example.com/a", type: "<script>", tags: ["ai", " ai ", "", 5, "x".repeat(60)] })
            .expect(200);
        const saved = ContentModel.docs[0];
        expect(saved.type).toBe("link");
        expect(saved.title).toBe("Post");
        expect(saved.tags).toEqual(["ai", "x".repeat(40)]);
    });

    it("detects LinkedIn by hostname, not by text in the URL", async () => {
        const client = api();
        const token = await signedIn(client, "anas");
        await client.post("/api/v1/content").set("Authorization", token)
            .send({ title: "x", link: "https://example.com/?ref=linkedin.com", type: "link" }).expect(200);
        expect(ContentModel.docs[0].type).toBe("link");
    });
});

describe("other people's content", () => {
    it("can't be hearted by another user", async () => {
        const { client, bob, id } = await twoUsers();
        await client.patch(`/api/v1/content/${id}`).set("Authorization", bob).send({ favourite: true }).expect(404);
        expect(ContentModel.docs[0].favourite).toBeUndefined();
    });

    it("can't be deleted by another user, and its chunks stay", async () => {
        const { client, bob, id } = await twoUsers();
        await client.delete("/api/v1/content").set("Authorization", bob).send({ contentId: id }).expect(404);
        expect(ContentModel.docs).toHaveLength(1);
        expect(ContentChunkModel.docs).toHaveLength(1);
    });

    it("isn't listed for another user", async () => {
        const { client, bob } = await twoUsers();
        const res = await client.get("/api/v1/content").set("Authorization", bob).expect(200);
        expect(res.body.content).toHaveLength(0);
    });

    it("can be hearted and deleted by its owner, removing its chunks", async () => {
        const { client, alice, id } = await twoUsers();
        await client.patch(`/api/v1/content/${id}`).set("Authorization", alice).send({ favourite: true }).expect(200);
        expect(ContentModel.docs[0].favourite).toBe(true);
        await client.delete("/api/v1/content").set("Authorization", alice).send({ contentId: id }).expect(200);
        expect(ContentModel.docs).toHaveLength(0);
        expect(ContentChunkModel.docs).toHaveLength(0);
    });

    it("rejects malformed IDs instead of erroring", async () => {
        const { client, alice } = await twoUsers();
        await client.delete("/api/v1/content").set("Authorization", alice).send({ contentId: { $gt: "" } }).expect(400);
        await client.patch("/api/v1/content/not-an-id").set("Authorization", alice).send({ favourite: true }).expect(400);
    });
});
