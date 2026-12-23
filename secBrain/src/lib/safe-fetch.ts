import { BlockList, isIP } from "node:net";
import { lookup } from "node:dns/promises";

/**
 * Fetching a URL that a user typed is dangerous on a server: "http://localhost:27017" or
 * "http://169.254.169.254" would let anyone reach internal services through us.
 * Every address is checked before it is fetched, and again after every redirect.
 *
 * Known limit: a hostile DNS server can answer differently between our check and the
 * fetch itself (DNS rebinding). Closing that needs a custom connection layer.
 */

export class UnsafeUrlError extends Error {}

const blocked = new BlockList();
const IPV4_BLOCKS: [string, number][] = [
    ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
    ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
    ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
];
const IPV6_BLOCKS: [string, number][] = [
    ["::", 128], ["::1", 128], ["64:ff9b::", 96], ["2001:db8::", 32], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8],
];
for (const [net, prefix] of IPV4_BLOCKS) blocked.addSubnet(net, prefix, "ipv4");
for (const [net, prefix] of IPV6_BLOCKS) blocked.addSubnet(net, prefix, "ipv6");

/** True for loopback, private, link-local, cloud metadata and other non-public addresses. */
export function isBlockedAddress(ip: string): boolean {
    const version = isIP(ip);
    if (version === 4) return blocked.check(ip, "ipv4");
    if (version === 6) {
        // IPv4 written as IPv6 (::ffff:127.0.0.1) would otherwise slip past the IPv4 list.
        if (/^::ffff:/i.test(ip)) return true;
        return blocked.check(ip, "ipv6");
    }
    return true;
}

type Resolver = (host: string) => Promise<{ address: string }[]>;
const resolveAll: Resolver = (host) => lookup(host, { all: true, verbatim: true });

const LOCAL_SUFFIXES = [".localhost", ".local", ".internal", ".lan", ".home.arpa"];

/** Throws UnsafeUrlError unless the URL is http(s) on a standard port and resolves only to public addresses. */
export async function assertPublicUrl(raw: string, resolve: Resolver = resolveAll): Promise<URL> {
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        throw new UnsafeUrlError("That isn't a valid web address");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new UnsafeUrlError("Only http and https addresses are allowed");
    if (url.username || url.password) throw new UnsafeUrlError("Addresses with a username or password aren't allowed");
    if (url.port && url.port !== "80" && url.port !== "443") throw new UnsafeUrlError("Only standard web ports are allowed");

    const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    if (isIP(host)) {
        if (isBlockedAddress(host)) throw new UnsafeUrlError("That address points to a private network");
        return url;
    }
    if (host === "localhost" || !host.includes(".") || LOCAL_SUFFIXES.some((s) => host.endsWith(s))) {
        throw new UnsafeUrlError("That address points to a private network");
    }

    let addresses: { address: string }[];
    try {
        addresses = await resolve(host);
    } catch {
        throw new UnsafeUrlError("That website couldn't be found");
    }
    if (addresses.length === 0 || addresses.some((a) => isBlockedAddress(a.address))) {
        throw new UnsafeUrlError("That address points to a private network");
    }
    return url;
}

interface SafeFetchOptions {
    maxRedirects?: number;
    timeoutMs?: number;
    resolve?: Resolver;
}

/** fetch() that refuses private addresses and follows redirects itself, checking each one. */
export async function safeFetch(
    raw: string,
    init: RequestInit = {},
    { maxRedirects = 5, timeoutMs = 8000, resolve = resolveAll }: SafeFetchOptions = {},
): Promise<{ response: Response; url: string }> {
    let current = raw;
    for (let hop = 0; hop <= maxRedirects; hop++) {
        const url = await assertPublicUrl(current, resolve);
        const response = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(timeoutMs) });
        const location = response.headers.get("location");
        if (response.status >= 300 && response.status < 400 && location) {
            await response.body?.cancel();
            current = new URL(location, url).toString();
            continue;
        }
        return { response, url: url.toString() };
    }
    throw new UnsafeUrlError("That address redirects too many times");
}

/** Reads a response body as text, stopping at maxBytes so a huge page can't exhaust memory. */
export async function readTextCapped(response: Response, maxBytes = 2_000_000): Promise<string> {
    if (!response.body) return "";
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let received = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        if (received > maxBytes) {
            await reader.cancel();
            break;
        }
        text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
}
