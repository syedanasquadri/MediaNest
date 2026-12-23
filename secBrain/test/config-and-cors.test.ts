import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { originMatcher } from "../src/lib/cors";

describe("config", () => {
    it("refuses to start without JWT_PASSWORD", async () => {
        vi.resetModules();
        vi.stubEnv("JWT_PASSWORD", "");
        await expect(import("../src/config")).rejects.toThrow(/JWT_PASSWORD is not set/);
        vi.unstubAllEnvs();
        vi.resetModules();
    });
});

describe("CORS origins", () => {
    const allowed = originMatcher("https://speckly.app, https://speckly-*-preview.vercel.app/");

    it("allows listed sites and wildcard previews", () => {
        expect(allowed("https://speckly.app")).toBe(true);
        expect(allowed("https://speckly-abc123-preview.vercel.app")).toBe(true);
    });

    it("blocks everything else", () => {
        expect(allowed("https://evil.com")).toBe(false);
        expect(allowed("https://speckly.app.evil.com")).toBe(false);
        expect(allowed("https://speckly-a.b-preview.vercel.app")).toBe(false);
        expect(allowed("http://speckly.app")).toBe(false);
    });

    it("are enforced by the app", async () => {
        const { createApp } = await import("../src/app");
        const app = createApp();
        const ok = await request(app).get("/health").set("Origin", "https://speckly.app");
        expect(ok.headers["access-control-allow-origin"]).toBe("https://speckly.app");
        const blocked = await request(app).get("/health").set("Origin", "https://evil.com");
        expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
    });
});
