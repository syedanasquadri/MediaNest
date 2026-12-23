import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";

vi.mock("../src/models", () => import("./helpers/fake-models"));
const { resetAll, UserModel } = await import("./helpers/fake-models");
const { api, signedIn } = await import("./helpers/app");

beforeEach(resetAll);

describe("sign-up", () => {
    it("rejects usernames and passwords that aren't text", async () => {
        await api().post("/api/v1/signup").send({ username: { $ne: "" }, password: "correct-horse" }).expect(400);
        await api().post("/api/v1/signup").send({ username: "anas", password: ["x"] }).expect(400);
    });

    it("rejects short passwords and odd usernames", async () => {
        const short = await api().post("/api/v1/signup").send({ username: "anas", password: "short" }).expect(400);
        expect(short.body.message).toMatch(/8 to 72/);
        await api().post("/api/v1/signup").send({ username: "a b", password: "correct-horse" }).expect(400);
        await api().post("/api/v1/signup").send({ username: "ab", password: "correct-horse" }).expect(400);
    });

    it("treats usernames that differ only in capitals as the same account", async () => {
        const client = api();
        await client.post("/api/v1/signup").send({ username: "Anas", password: "correct-horse" }).expect(200);
        await client.post("/api/v1/signup").send({ username: "anas", password: "another-pass" }).expect(409);
        expect(UserModel.docs).toHaveLength(1);
    });

    it("stores a bcrypt hash, never the password", async () => {
        await api().post("/api/v1/signup").send({ username: "anas", password: "correct-horse" }).expect(200);
        expect(String(UserModel.docs[0].password)).toMatch(/^\$2[ab]\$/);
    });
});

describe("sign-in", () => {
    it("signs in with any capitalisation of the username", async () => {
        const client = api();
        await signedIn(client, "Anas");
        await client.post("/api/v1/signin").send({ username: "ANAS", password: "correct-horse" }).expect(200);
    });

    it("can't be tricked into matching another account with regex characters", async () => {
        const client = api();
        await signedIn(client, "anas");
        for (const username of [".*", "a.*", "an.s", "^anas$|x"]) {
            await client.post("/api/v1/signin").send({ username, password: "correct-horse" }).expect(403);
        }
    });

    it("rejects a wrong password", async () => {
        const client = api();
        await signedIn(client, "anas");
        await client.post("/api/v1/signin").send({ username: "anas", password: "wrong-password" }).expect(403);
    });

    it("issues tokens that expire after 7 days", async () => {
        const token = await signedIn(api(), "anas");
        const { exp, iat } = jwt.decode(token) as { exp: number; iat: number };
        expect(exp - iat).toBe(7 * 24 * 60 * 60);
    });

    it("upgrades a legacy plaintext password to bcrypt on sign-in", async () => {
        await UserModel.create({ username: "old", password: "plain-text-pass" });
        await api().post("/api/v1/signin").send({ username: "old", password: "plain-text-pass" }).expect(200);
        expect(String(UserModel.docs[0].password)).toMatch(/^\$2[ab]\$/);
    });

    it("limits repeated attempts from one address", async () => {
        const client = api({ authAttemptLimit: 2 });
        await client.post("/api/v1/signin").send({ username: "x", password: "y" }).expect(403);
        await client.post("/api/v1/signin").send({ username: "x", password: "y" }).expect(403);
        const blocked = await client.post("/api/v1/signin").send({ username: "x", password: "y" }).expect(429);
        expect(blocked.body.message).toMatch(/Too many attempts/);
    });
});

describe("login tokens", () => {
    const secret = process.env.JWT_PASSWORD!;

    it("rejects requests without a token", async () => {
        await api().get("/api/v1/me").expect(403);
    });

    it("accepts the raw token and the Bearer form", async () => {
        const client = api();
        const token = await signedIn(client, "anas");
        await client.get("/api/v1/me").set("Authorization", token).expect(200);
        const me = await client.get("/api/v1/me").set("Authorization", `Bearer ${token}`).expect(200);
        expect(me.body.username).toBe("anas");
    });

    it("rejects expired tokens", async () => {
        const token = jwt.sign({ id: "abc", exp: Math.floor(Date.now() / 1000) - 10 }, secret);
        const res = await api().get("/api/v1/me").set("Authorization", token).expect(403);
        expect(res.body.message).toBe("Invalid or expired token");
    });

    it("rejects tokens signed with another secret or with no signature", async () => {
        await api().get("/api/v1/me").set("Authorization", jwt.sign({ id: "abc" }, "fallback_jwt_secret")).expect(403);
        const unsigned = jwt.sign({ id: "abc" }, "", { algorithm: "none" });
        await api().get("/api/v1/me").set("Authorization", unsigned).expect(403);
    });
});
