/**
 * Builds a checker for the CORS_ORIGINS setting: a comma-separated list of exact origins.
 * A "*" matches one part of a hostname, so
 * "https://speckly-*-syed-anas-quadris-projects-2f94d3a9.vercel.app" allows this project's
 * Vercel previews without allowing every site on vercel.app.
 */
export function originMatcher(setting: string): (origin: string) => boolean {
    const patterns = setting
        .split(",")
        .map((s) => s.trim().replace(/\/+$/, ""))
        .filter(Boolean)
        .map((s) => new RegExp("^" + s.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[a-z0-9-]+") + "$", "i"));
    return (origin) => patterns.some((p) => p.test(origin));
}
