import { CORS_ORIGINS_SET, PORT } from "./config";
import { createApp } from "./app";
import { connectDB } from "./db";
import { logger } from "./logger";

const app = createApp();

if (!CORS_ORIGINS_SET) {
    logger.warn("CORS_ORIGINS is not set, so only local dev servers can call the API from a browser.");
}

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            logger.info(`Speckly backend listening on port ${PORT}`);
        });
    })
    .catch((err) => {
        logger.error({ err }, "Failed to start server due to DB connection error");
        process.exit(1);
    });

export default app;
