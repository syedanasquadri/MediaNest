import { NextFunction, Request, Response } from "express";
import { JWT_PASSWORD } from "../config";
import jwt, { JwtPayload } from "jsonwebtoken";

export const userMiddleware = (req: Request, res: Response, next: NextFunction): void => {
    const header = req.headers["authorization"];

    if (!header) {
        res.status(403).json({ message: "You are not signed in" });
        return;
    }

    // Accept the raw token (what the web app sends) and "Bearer <token>" (what most clients send).
    const token = header.startsWith("Bearer ") ? header.slice(7) : header;

    try {
        const decoded = jwt.verify(token, JWT_PASSWORD, { algorithms: ["HS256"] }) as JwtPayload;
        if (decoded && typeof decoded.id === "string") {
            req.userId = decoded.id;
            next();
        } else {
            res.status(403).json({ message: "You are not signed in" });
        }
    } catch {
        res.status(403).json({ message: "Invalid or expired token" });
    }
};
