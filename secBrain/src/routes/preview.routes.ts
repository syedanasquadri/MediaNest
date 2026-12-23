import { Router, Request, Response } from "express";
import { fetchPreviewMetadata } from "../services/scraper.service";
import { userMiddleware } from "../middleware/auth.middleware";
import { UnsafeUrlError } from "../lib/safe-fetch";
import { isHttpUrl } from "../utils";

export const previewRouter = Router();

// Signed-in users only, so the server can't be used as an open proxy.
previewRouter.get("/preview", userMiddleware, async (req: Request, res: Response): Promise<void> => {
    const targetUrl = req.query.url;
    if (!isHttpUrl(targetUrl)) {
        res.status(400).json({ message: "A valid http or https URL is required" });
        return;
    }

    try {
        res.json(await fetchPreviewMetadata(targetUrl));
    } catch (e) {
        if (e instanceof UnsafeUrlError) {
            res.status(400).json({ message: e.message });
            return;
        }
        res.status(422).json({ message: "Could not fetch preview metadata" });
    }
});
