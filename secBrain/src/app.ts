import express from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { CORS_ORIGINS, NODE_ENV } from "./config";
import { logger } from "./logger";
import { originMatcher } from "./lib/cors";
import { authRouter } from "./routes/auth.routes";
import { contentRouter } from "./routes/content.routes";
import { previewRouter } from "./routes/preview.routes";
import { shareRouter } from "./routes/share.routes";

export interface AppOptions {
    /** Sign-in and sign-up attempts allowed per IP address every 15 minutes. */
    authAttemptLimit?: number;
}

/** Builds the Express app without connecting to the database, so tests can use it directly. */
export function createApp({ authAttemptLimit = 20 }: AppOptions = {}) {
    const app = express();
    const isAllowedOrigin = originMatcher(CORS_ORIGINS);

    // Render and similar hosts sit behind one proxy; this makes req.ip the visitor's address.
    app.set("trust proxy", 1);
    app.disable("x-powered-by");

    if (NODE_ENV !== "test") app.use(pinoHttp({ logger }));
    app.use(express.json({ limit: "100kb" }));
    app.use(cors({
        // Requests without an Origin header (curl, server-to-server) don't come from a browser page.
        origin: (origin, callback) => callback(null, !origin || isAllowedOrigin(origin)),
    }));

    app.get("/health", (_req, res) => {
        res.json({ status: "ok", timestamp: new Date().toISOString() });
    });

    app.use("/api/v1", authRouter(authAttemptLimit));
    app.use("/api/v1", contentRouter);
    app.use("/api/v1", previewRouter);
    app.use("/api/v1", shareRouter);

    return app;
}
