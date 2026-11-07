export async function hashPassword(password: string): Promise<string> {
    const crypto = require("crypto");
    const secret = process.env.HASH_SECRET_256 || "";
    const hash = await crypto
        .createHmac("sha256", secret)
        .update(password)
        .digest("hex");
    return hash;
}
