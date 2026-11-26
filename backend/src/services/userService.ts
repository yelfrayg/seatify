import dotenv from "dotenv";
import { SeatStatus, ServiceResponse } from "../../types";
import { v4 as uuidv4 } from "uuid";
import { db } from "../prisma/db";
import { hashPassword } from "../utils/hashPassword";
import jwt from "jsonwebtoken";

dotenv.config();

const JWT_EXPIRATION = '24h'; // Set the expiration time for the token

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

        const jwtToken = jwt.sign(
            { userId: user.id, email: user.email, role: 'user:default' },
            process.env.JWT_SECRET as string,
            { expiresIn: JWT_EXPIRATION || '1h' } // Set the expiration time for the token
        );

        return {
            success: true,
            data: {
                user: {
                    userId: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                },
                token: jwtToken,
            },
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

        const jwtToken = jwt.sign(
            { userId: user.id, email: user.email, role: 'user:default' },
            process.env.JWT_SECRET as string,
            { expiresIn: JWT_EXPIRATION }
        );

        return {
            success: true,
            data: {
                user: {
                    userId: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                },
                token: jwtToken,
            },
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

export async function getBookingsByUserId(userId: string): Promise<ServiceResponse<any>> {
    try {
        const bookings = await db.orm.public.Seat
        .include("flight", (flight) =>
            flight.select(
                "id",
                "flightNumber",
                "startIATA",
                "endIATA",
                "startFull",
                "endFull",
                "departureTime",
                "arrivalTime",
            )
        )
        .where({ userId: userId })
        .select("id", "seatNumber", "flightId", "status", "reservedAt")
        .all();
        const activeBookings = bookings.filter(
            (booking) =>
                booking.status === ("RESERVED" as SeatStatus) ||
                booking.status === ("TAKEN" as SeatStatus)
        );
        return {
            success: true,
            data: activeBookings,
            error: null,
        };
    } catch (error) {
        console.error("Error fetching bookings by user ID:", error);
        return {
            success: false,
            error: JSON.stringify(error),
        };
    }
}