import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: ["test/**/*.test.ts"],
        env: {
            NODE_ENV: "test",
            JWT_PASSWORD: "test-secret-for-vitest-only",
            CORS_ORIGINS: "https://speckly.app,https://speckly-*-preview.vercel.app",
        },
    },
});
