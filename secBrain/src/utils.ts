import { randomBytes } from "node:crypto";

/** Unguessable ID for share links: 16 random bytes as 22 URL-safe characters. */
export function randomHash(bytes = 16): string {
    return randomBytes(bytes).toString("base64url");
}

/** Makes user text safe to use inside a regular expression. */
export function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isHttpUrl(value: unknown): value is string {
    if (typeof value !== "string" || value.length > 2048) return false;
    try {
        const { protocol } = new URL(value);
        return protocol === "http:" || protocol === "https:";
    } catch {
        return false;
    }
}

/** Hostname of a URL without "www." or "m.", or "" if it isn't a URL. */
export function hostOf(link: string): string {
    try {
        return new URL(link).hostname.replace(/^(www|m)\./, "").toLowerCase();
    } catch {
        return "";
    }
}

export function isHost(link: string, ...hosts: string[]): boolean {
    const host = hostOf(link);
    return hosts.some((h) => host === h || host.endsWith(`.${h}`));
}
