import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { UserModel, ContentModel } from "../models";
import { JWT_EXPIRES_IN, JWT_PASSWORD } from "../config";
import { userMiddleware } from "../middleware/auth.middleware";
import { escapeRegExp } from "../utils";

const USERNAME_RULE = /^[a-zA-Z0-9_.-]{3,32}$/;
const MIN_PASSWORD = 8;
// bcrypt only looks at the first 72 bytes, so longer passwords would be silently cut.
const MAX_PASSWORD = 72;

/** Case-insensitive exact match. Escaping stops "." or ".*" from matching other accounts. */
function sameUsername(username: string) {
    return { username: { $regex: new RegExp(`^${escapeRegExp(username)}$`, "i") } };
}

function readCredentials(body: unknown): { username: string; password: string } | null {
    const { username, password } = (body ?? {}) as Record<string, unknown>;
    if (typeof username !== "string" || typeof password !== "string") return null;
    const trimmed = username.trim();
    if (!trimmed || !password || trimmed.length > 64 || password.length > 200) return null;
    return { username: trimmed, password };
}

function isDuplicateKeyError(err: unknown): boolean {
    return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
}

export function authRouter(attemptLimit = 20) {
    const router = Router();
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: attemptLimit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { message: "Too many attempts. Wait 15 minutes and try again." },
    });

    router.post("/signup", limiter, async (req: Request, res: Response): Promise<void> => {
        const credentials = readCredentials(req.body);
        if (!credentials) {
            res.status(400).json({ message: "Enter a username and a password." });
            return;
        }
        const { username, password } = credentials;
        if (!USERNAME_RULE.test(username)) {
            res.status(400).json({ message: "Usernames are 3 to 32 characters: letters, numbers, dots, dashes or underscores." });
            return;
        }
        if (password.length < MIN_PASSWORD || Buffer.byteLength(password) > MAX_PASSWORD) {
            res.status(400).json({ message: `Passwords need ${MIN_PASSWORD} to ${MAX_PASSWORD} characters.` });
            return;
        }

        try {
            // Sign-in ignores capital letters, so "Anas" and "anas" must not be two accounts.
            if (await UserModel.exists(sameUsername(username))) {
                res.status(409).json({ message: "User already exists" });
                return;
            }
            await UserModel.create({ username, password: await bcrypt.hash(password, 10) });
            res.json({ message: "User signed up" });
        } catch (err) {
            if (isDuplicateKeyError(err)) {
                res.status(409).json({ message: "User already exists" });
                return;
            }
            res.status(500).json({ message: "Internal server error" });
        }
    });

    router.post("/signin", limiter, async (req: Request, res: Response): Promise<void> => {
        const credentials = readCredentials(req.body);
        if (!credentials) {
            res.status(400).json({ message: "Enter a username and a password." });
            return;
        }
        const { username, password } = credentials;

        try {
            const existingUser = await UserModel.findOne(sameUsername(username));

            if (!existingUser || !existingUser.password) {
                res.status(403).json({ message: "Wrong username or password" });
                return;
            }

            // Support both bcrypt hashes and legacy plaintext passwords
            let isPasswordCorrect = false;
            if (existingUser.password.startsWith("$2b$") || existingUser.password.startsWith("$2a$")) {
                isPasswordCorrect = await bcrypt.compare(password, existingUser.password);
            } else if (password === existingUser.password) {
                // Legacy plaintext fallback: verify and auto-upgrade to bcrypt
                isPasswordCorrect = true;
                existingUser.password = await bcrypt.hash(password, 10);
                await existingUser.save();
            }

            if (!isPasswordCorrect) {
                res.status(403).json({ message: "Wrong username or password" });
                return;
            }

            const token = jwt.sign({ id: String(existingUser._id) }, JWT_PASSWORD, {
                algorithm: "HS256",
                expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"],
            });
            res.json({ token });
        } catch {
            res.status(500).json({ message: "Internal server error" });
        }
    });

    router.get("/me", userMiddleware, async (req: Request, res: Response): Promise<void> => {
        try {
            const user = await UserModel.findById(req.userId).select("-password");
            if (!user) {
                res.status(404).json({ message: "User not found" });
                return;
            }
            const contentCount = await ContentModel.countDocuments({ userId: req.userId });
            res.json({ username: user.username, userId: user._id, contentCount });
        } catch {
            res.status(500).json({ message: "Failed to fetch profile" });
        }
    });

    return router;
}
