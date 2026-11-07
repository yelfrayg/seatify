import dotenv from "dotenv";
import { ServiceResponse } from "../../types";
import { db } from "../prisma/db";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

export async function checkKeyExists(key: string): Promise<boolean> {
    try {
        // 10 Sekunden alter Zeitstempel
        const tenSecondsAgo = new Date(Date.now() - 10000);
        const result = await db.orm.public.IdempotentKey
                        .where(k => k.key.eq(key))
                        .where(k => k.createdAt.gte(tenSecondsAgo))
                        .first();

        return !!result;
    } catch (error) {
        console.error("Error checking key existence:", error);
        return false;
    }
}

export async function saveKey(key: string): Promise<ServiceResponse<any>> {
    try {
        const newKey = await db.orm.public.IdempotentKey.create({
                id: uuidv4(),
                key: key,
                createdAt: new Date(),
        });
        return {
            success: true,
            data: newKey,
            error: null,
        };
    } catch (error) {
        console.error("Error saving key:", error);
        return {
            success: false,
            data: null,
            error: "Error saving key",
        };
    }
}
