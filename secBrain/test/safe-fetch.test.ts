import { afterEach, describe, expect, it, vi } from "vitest";
import { assertPublicUrl, isBlockedAddress, readTextCapped, safeFetch, UnsafeUrlError } from "../src/lib/safe-fetch";

const publicDns = async () => [{ address: "93.184.216.34" }];
const privateDns = async () => [{ address: "10.1.2.3" }];

afterEach(() => vi.unstubAllGlobals());

describe("isBlockedAddress", () => {
    it.each([
        "127.0.0.1", "10.0.0.1", "172.16.5.4", "172.31.255.255", "192.168.1.1", "169.254.169.254",
        "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "::ffff:7f00:1",
    ])("blocks %s", (ip) => expect(isBlockedAddress(ip)).toBe(true));

    it.each(["93.184.216.34", "8.8.8.8", "172.32.0.1", "2606:4700:4700::1111"])("allows %s", (ip) => {
        expect(isBlockedAddress(ip)).toBe(false);
    });
});

describe("assertPublicUrl", () => {
    it("allows ordinary public websites", async () => {
        await expect(assertPublicUrl("https://example.com/page", publicDns)).resolves.toBeInstanceOf(URL);
    });

    it.each([
        "ftp://example.com", "file:///etc/passwd", "javascript:alert(1)", "https://user:pass@example.com",
        "http://example.com:8080", "http://localhost", "http://intranet", "http://printer.local", "http://[::1]",
    ])("rejects %s", async (url) => {
        await expect(assertPublicUrl(url, publicDns)).rejects.toBeInstanceOf(UnsafeUrlError);
    });

    it("rejects names that resolve to a private address", async () => {
        await expect(assertPublicUrl("https://sneaky.example.com", privateDns)).rejects.toBeInstanceOf(UnsafeUrlError);
    });
});

describe("safeFetch", () => {
    it("stops a public address from redirecting to a private one", async () => {
        const fetchMock = vi.fn(async () => new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } }));
        vi.stubGlobal("fetch", fetchMock);
        await expect(safeFetch("https://example.com", {}, { resolve: publicDns })).rejects.toBeInstanceOf(UnsafeUrlError);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("never lets fetch follow redirects by itself", async () => {
        const fetchMock = vi.fn(async (_url: URL, _init?: RequestInit) => new Response("ok", { status: 200 }));
        vi.stubGlobal("fetch", fetchMock);
        await safeFetch("https://example.com", {}, { resolve: publicDns });
        expect(fetchMock.mock.calls[0][1]?.redirect).toBe("manual");
    });

    it("follows safe redirects and reports the final address", async () => {
        const fetchMock = vi.fn()
            .mockResolvedValueOnce(new Response(null, { status: 301, headers: { location: "/final" } }))
            .mockResolvedValueOnce(new Response("ok", { status: 200 }));
        vi.stubGlobal("fetch", fetchMock);
        const { response, url } = await safeFetch("https://example.com/start", {}, { resolve: publicDns });
        expect(url).toBe("https://example.com/final");
        expect(await response.text()).toBe("ok");
    });

    it("gives up after too many redirects", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 302, headers: { location: "https://example.com/again" } })));
        await expect(safeFetch("https://example.com", {}, { resolve: publicDns, maxRedirects: 3 })).rejects.toThrow(/too many/);
    });
});

describe("readTextCapped", () => {
    it("stops reading at the size limit", async () => {
        const text = await readTextCapped(new Response("a".repeat(5000)), 1000);
        expect(text.length).toBeLessThanOrEqual(1000);
    });
});
