import dotenv from "dotenv";
dotenv.config({ quiet: true });

function required(name: string): string {
    const value = process.env[name]?.trim();
    if (!value) {
        throw new Error(`${name} is not set. Add it to secBrain/.env locally, or to your host's environment settings.`);
    }
    return value;
}

// No fallback: a default secret in a public repo would let anyone forge login tokens.
export const JWT_PASSWORD = required("JWT_PASSWORD");
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
export const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/brainly";
export const PORT = Number(process.env.PORT) || 3001;
export const NODE_ENV = process.env.NODE_ENV || "development";
export const LOG_LEVEL = process.env.LOG_LEVEL || "info";

// Sites allowed to call the API from a browser. Local Vite dev servers are allowed when unset.
export const CORS_ORIGINS = process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173";
export const CORS_ORIGINS_SET = Boolean(process.env.CORS_ORIGINS);

// Optional AI Embedding API keys
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
