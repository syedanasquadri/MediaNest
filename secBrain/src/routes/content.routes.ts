import { Router, Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { ContentModel, ContentChunkModel } from "../models";
import { userMiddleware } from "../middleware/auth.middleware";
import { resolveUrl } from "../services/scraper.service";
import { isHost, isHttpUrl } from "../utils";

const TYPES = ["youtube", "twitter", "linkedin", "instagram", "link"];
const MAX_TAGS = 20;

function optionalText(value: unknown, max: number): string | undefined {
    return typeof value === "string" ? value.slice(0, max) : undefined;
}

function optionalUrl(value: unknown): string | undefined {
    return isHttpUrl(value) ? value : undefined;
}

export const contentRouter = Router();

contentRouter.post("/content", userMiddleware, async (req: Request, res: Response): Promise<void> => {
    const { title } = req.body;
    let { link, type } = req.body;

    // Only web links: a "javascript:" link would run code when someone opens it.
    if (typeof title !== "string" || !title.trim() || !isHttpUrl(link)) {
        res.status(400).json({
            message: "A title and an http or https link are required"
        });
        return;
    }
    if (!TYPES.includes(type)) type = "link";

    // Auto-detect and resolve shortlinks / canonical URLs
    if (isHost(link, "lnkd.in")) {
        link = await resolveUrl(link);
        type = "linkedin";
    } else if (isHost(link, "linkedin.com")) {
        type = "linkedin";
    } else if (isHost(link, "instagram.com", "instagr.am")) {
        type = "instagram";
        link = link.split("?")[0].replace(/\/+$/, "");
    }

    const tags: string[] = Array.isArray(req.body.tags)
        ? [...new Set<string>(req.body.tags.filter((t: unknown): t is string => typeof t === "string").map((t: string) => t.trim().slice(0, 40)).filter(Boolean))].slice(0, MAX_TAGS)
        : [];

    await ContentModel.create({
        title: title.trim().slice(0, 300),
        link,
        type,
        description: optionalText(req.body.description, 5000),
        image: optionalUrl(req.body.image),
        siteName: optionalText(req.body.siteName, 100),
        favicon: optionalUrl(req.body.favicon),
        userId: req.userId,
        tags
    });

    res.json({
        message: "Content added"
    });
});

contentRouter.get("/content", userMiddleware, async (req: Request, res: Response): Promise<void> => {
    const userId = req.userId;
    // Sorted by newest first without redundant join on user's own profile
    const content = await ContentModel.find({
        userId
    }).sort({ createdAt: -1 });

    res.json({
        content
    });
});

contentRouter.patch("/content/:id", userMiddleware, async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { favourite } = req.body;

    if (!isValidObjectId(id) || typeof favourite !== "boolean") {
        res.status(400).json({ message: "A valid content ID and a true or false favourite are required" });
        return;
    }

    try {
        const result = await ContentModel.updateOne({ _id: id, userId: req.userId }, { $set: { favourite } });
        if (result.matchedCount === 0) {
            res.status(404).json({ message: "Content not found or unauthorized" });
            return;
        }
        res.json({ message: favourite ? "Added to favourites" : "Removed from favourites" });
    } catch {
        res.status(500).json({ message: "Failed to update content" });
    }
});

contentRouter.delete("/content", userMiddleware, async (req: Request, res: Response): Promise<void> => {
    const contentId = req.body?.contentId;

    if (!isValidObjectId(contentId)) {
        res.status(400).json({
            message: "A valid content ID is required"
        });
        return;
    }

    try {
        const result = await ContentModel.deleteOne({
            _id: contentId,
            userId: req.userId
        });

        if (result.deletedCount === 0) {
            res.status(404).json({
                message: "Content not found or unauthorized"
            });
            return;
        }

        // Clean up any associated vector chunks for this content
        await ContentChunkModel.deleteMany({
            contentId,
            userId: req.userId
        });

        res.json({
            message: "Content Deleted"
        });
    } catch {
        res.status(500).json({
            message: "Failed to delete content"
        });
    }
});

