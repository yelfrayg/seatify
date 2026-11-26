import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const validateJWT = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const token = req.headers["authorization"]?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ error: "Unauthorized. Please log in." });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
            userId: string;
            email: string;
            role: string;
        };
        if (decoded.role != "user:default") {
            return res
                .status(403)
                .json({
                    error: "Access denied. You do not have the required role.",
                });
        }
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid token." });
    }
};

export const checkUserId = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const userId = req.header("User-Id");
    if (!userId) {
        const response = {
            success: false,
            error: "User ID is required.",
        };
        return res.status(400).json(response);
    }
    next();
};
