import { describe, expect, it } from "vitest";
import { chunkArticleText, chunkTranscript } from "../src/services/chunking.service";

const words = (n: number, prefix = "w") => Array.from({ length: n }, (_, i) => `${prefix}${i}`).join(" ");

describe("chunkTranscript", () => {
    // 40 lines of 10 words, each 5 seconds long.
    const transcript = Array.from({ length: 40 }, (_, i) => ({ text: words(10, `l${i}-`), startSeconds: i * 5, durationSeconds: 5 }));
    const chunks = chunkTranscript(transcript, { targetWordsPerChunk: 100, overlapWords: 20 });

    it("keeps the start and end time of each passage", () => {
        expect(chunks[0].startSeconds).toBe(0);
        for (const chunk of chunks) expect(chunk.endSeconds!).toBeGreaterThan(chunk.startSeconds!);
        expect(chunks.at(-1)!.endSeconds).toBe(200);
    });

    it("overlaps neighbouring passages", () => {
        for (let i = 1; i < chunks.length; i++) {
            expect(chunks[i].startSeconds!).toBeLessThan(chunks[i - 1].endSeconds!);
        }
    });

    it("covers every line and numbers chunks in order", () => {
        const all = chunks.map((c) => c.text).join(" ");
        for (let i = 0; i < 40; i++) expect(all).toContain(`l${i}-0`);
        expect(chunks.map((c) => c.chunkIndex)).toEqual(chunks.map((_, i) => i));
    });

    it("returns nothing for an empty transcript", () => {
        expect(chunkTranscript([])).toEqual([]);
    });
});

describe("chunkArticleText", () => {
    it("keeps short articles in one chunk", () => {
        expect(chunkArticleText("A short article.")).toHaveLength(1);
    });

    it("splits long articles into chunks no longer than the limit", () => {
        const article = Array.from({ length: 30 }, (_, i) => `Paragraph ${i}. ${words(60)}.`).join("\n\n");
        const chunks = chunkArticleText(article, { maxCharsPerChunk: 800, overlapChars: 100 });
        expect(chunks.length).toBeGreaterThan(1);
        for (const chunk of chunks) expect(chunk.text.length).toBeLessThanOrEqual(900);
        expect(chunks.map((c) => c.text).join(" ")).toContain("Paragraph 29.");
    });

    it("returns nothing for empty text", () => {
        expect(chunkArticleText("   ")).toEqual([]);
    });
});
