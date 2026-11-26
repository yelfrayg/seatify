import crypto from "node:crypto";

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