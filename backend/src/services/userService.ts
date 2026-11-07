import dotenv from "dotenv";
import { ServiceResponse } from "../../types";
import { v4 as uuidv4 } from "uuid";
import { db } from "../prisma/db";
import { hashPassword } from "../utils/hashPassword";

dotenv.config();

export async function saveUser(
    firstName: string,
    lastName: string,
    email: string,
    password: string
): Promise<ServiceResponse<any>> {
    try {
        const user = await db.orm.public.User.create({
            id: uuidv4(),
            firstName: firstName,
            lastName: lastName,
            email: email,
            passwordHash: await hashPassword(password),
        });

        // Wenn ein Nutzer mit dieser E-Mail bereits existiert, wird eine Fehlermeldung zurückgegeben
        if (!user) {
            return {
                success: false,
                error: "User with this email already exists",
            };
        }

        return {
            success: true,
            data: user,
            error: null,
        };
    } catch (error) {
        console.error("Error saving user:", error);
        return {
            success: false,
            error: JSON.stringify(error),
        };
    }
}

export async function checkExistence(
    email: string,
    password: string
): Promise<ServiceResponse<any>> {
    try {
        const hashedPassword = await hashPassword(password);
        const user = await db.orm.public.User
                    .where(u => u.email.eq(email))
                    .where(u => u.passwordHash.eq(hashedPassword))
                    .first();
        if (!user) {
            return {
                success: false,
                error: "User not found",
            };
        }
        return {
            success: true,
            data: user,
            error: null,
        };
    } catch (error) {
        console.error("Error checking user existence:", error);
        return {
            success: false,
            error: JSON.stringify(error),
        };
    }
}