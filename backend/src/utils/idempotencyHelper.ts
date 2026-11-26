import crypto from "node:crypto";
import dotenv from "dotenv";
import { IdempotencyKeyStatus } from "../../types";
import { Request, Response, NextFunction } from "express";
import { db } from "../prisma/db";

dotenv.config();

export interface RequestFingerprintInput {
    method: string;
    path: string;
    body: unknown;
}

export function buildRequestHash(input: RequestFingerprintInput): string {
    const canonical = JSON.stringify({
        method: input.method.toUpperCase(),
        path: input.path,
        body: input.body,
    });
    return crypto.createHash("sha256").update(canonical).digest("hex");
}

export function getDefaultExpiresAt(ttlHours = 24): Date {
    return new Date(Date.now() + ttlHours * 60 * 60 * 1000);
}

export async function idempotencyMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }

    const idemKey = req.header("Idempotency-Key");
    const userId = req.header("User-Id");

    if (!idemKey) return next();

    const requestHash = buildRequestHash(req);
    const now = new Date();

    try {
        const existingKey = await db.orm.public.IdempotentKey.where({
            user_id: userId,
            key_value: idemKey,
        }).first();

        if (existingKey) {
            const isExpired =
                existingKey.expires_at &&
                new Date(existingKey.expires_at).getTime() <= now.getTime();

            if (!isExpired) {
                if (existingKey.request_hash !== requestHash) {
                    return res.status(422).json({
                        success: false,
                        error: "Idempotency key already used with a different request.",
                    });
                }

                if (existingKey.status === "PROCESSING") {
                    return res.status(409).json({
                        success: false,
                        error: "Request is still being processed.",
                    });
                }

                if (existingKey.status === "COMPLETED") {
                    return res.status(existingKey.status_code ?? 200).json({
                        success: true,
                        idempotentReplay: true,
                        data: existingKey,
                    });
                }
            }
        }

        const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000);
        let createdKeyId: string | undefined;

        try {
            const created = await db.orm.public.IdempotentKey.create({
                user_id: userId,
                key_value: idemKey,
                request_hash: requestHash,
                status: "PROCESSING" as IdempotencyKeyStatus,
                status_code: null,
                expires_at: expiresAt,
            });
            createdKeyId = created?.id;
        } catch (err) {
            return res.status(409).json({
                success: false,
                error: "Simultaneous request with the same Idempotency-Key detected",
            });
        }

        const keyFilter = createdKeyId
            ? { id: createdKeyId }
            : { user_id: userId, key_value: idemKey };

        const originalJson = res.json.bind(res);
        res.json = ((body: any) => {
            const statusCode = res.statusCode;
            const isSuccess = statusCode >= 200 && statusCode < 300;
            const nextStatus: IdempotencyKeyStatus = isSuccess
                ? "COMPLETED"
                : "FAILED";

            void db.orm.public.IdempotentKey.where(keyFilter)
                .update({
                    status: nextStatus,
                    status_code: statusCode,
                })
                .then(() => originalJson(body))
                .catch((err: unknown) => {
                    console.error("Failed to update idempotency key status:", err);
                    if (!res.headersSent) {
                        res.status(500);
                        originalJson({
                            success: false,
                            error: "Failed to save idempotency result",
                        });
                    }
                });
            return res;
        }) as any;

        return next();
    } catch (error) {
        console.error("Error in Idempotency Middleware:", error);
        return res.status(500).json({
            success: false,
            error: "Idempotency check failed",
        });
    }
}