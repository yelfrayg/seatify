import dotenv from "dotenv";
import { ServiceResponse } from "../../types";
import { db } from "../prisma/db";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

// export async function checkKeyExists(key: string): Promise<any | false> {
//     try {
//         // 10 Sekunden alter Zeitstempel
//         const result = await db.orm.public.IdempotentKey
//                         .where(k => k.key.eq(key))
//                         .first();
//         if (!result) {
//             return false;
//         }
//         return result;
//     } catch (error) {
//         console.error("Error checking key existence:", error);
//         return false;
//     }
// }

// export async function saveKey(key: string): Promise<ServiceResponse<any>> {
//     try {
//         console.log("Saving key:", key);
//         const newKey = await db.orm.public.IdempotentKey.create({
//                 id: uuidv4(),
//                 key: key,
//                 response: {
//                     message: "Request received. Please wait for processing.",
//                 },
//                 createdAt: new Date(),
//         });
//         return {
//             success: true,
//             data: newKey,
//             error: null,
//         };
//     } catch (error) {
//         console.error("Error saving key:", error);
//         return {
//             success: false,
//             data: null,
//             error: "Error saving key",
//         };
//     }
// }

// export async function updateKeyResponse(key: string, response: any): Promise<ServiceResponse<any>> {
//     try {
//         const updatedKey = await db.orm.public.IdempotentKey
//             .where(k => k.key.eq(key))
//             .update({ response: response });
//         return {
//             success: true,
//             data: updatedKey,
//             error: null,
//         };
//     } catch (error) {
//         console.error("Error updating key response:", error);
//         return {
//             success: false,
//             data: null,
//             error: "Error updating key response",
//         };
//     }
// }