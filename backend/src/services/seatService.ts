import dotenv from "dotenv";
import { ServiceResponse, SeatStatus } from "../../types";
import { v4 as uuidv4 } from "uuid";
import { db } from "../prisma/db";

dotenv.config();

export async function getSeatsService(
    flightId: string,
): Promise<ServiceResponse<any[]>> {
    try {
        // Alle Sitzplätze, aber ohne die userId, um die Privatsphäre der Benutzer zu schützen
        const seats = await db.orm.public.Seat.where({
            flightId: flightId,
        })
        .select("id", "flightId", "seatNumber", "status", "version")
        .all();
        return {
            success: true,
            data: seats,
            error: null,
        };
    } catch (error) {
        console.error("Error fetching seats from database:", error);
        return {
            success: false,
            error: "Error fetching seats",
        };
    }
}

export async function reserveSeatService(
    userId: string,
    flightId: string,
    seatNumber: string,
    currentVersion: number,
): Promise<ServiceResponse<any>> {
    try {
        // Es soll nur der Sitz geupdatet werden, wenn die currentVersion mit der Version in der Datenbank übereinstimmt. Dies verhindert, dass ein Sitz von zwei Benutzern gleichzeitig reserviert wird.
        console.log(`Reserving seat ${seatNumber} for flight ${flightId} by user ${userId} with current version ${currentVersion}`);

        const existingSeat = await db.orm.public.Seat.where({
            flightId: flightId,
            seatNumber: seatNumber,
        }).first();

        if (!existingSeat) {
            return {
                success: false,
                error: "Seat not found",
            };
        }

        // A reservation can be resumed by its owner without trying to reserve it again.
        if (
            existingSeat.status === ("RESERVED" as SeatStatus) &&
            existingSeat.userId === userId
        ) {
            return {
                success: true,
                data: existingSeat,
            };
        }

        const seat = await db.orm.public.Seat.where({
            flightId: flightId,
            seatNumber: seatNumber,
            userId: null, // Nur freie Sitze können reserviert werden. Die Reservierung kann nur fortgesetzt werden, wenn der Sitz null ist , oder der Benutzer, der reserviert, bereits der Besitzer des Sitzes ist.
            status: "FREE" as SeatStatus,
            version: currentVersion, // Überprüfen der Version
        }).update({
            status: "RESERVED" as SeatStatus,
            userId: userId,
            version: currentVersion + 1,
            reservedAt: new Date(),
        });

        if (!seat || seat.version !== currentVersion + 1) {
            return {
                success: false,
                error: `Seat ${seatNumber} has already been reserved by another user.`,
            };
        }
        return {
            success: true,
            data: seat,
        };
    } catch (error) {
        return {
            success: false,
            error: "Error updating seat status",
        };
    }
}

export async function getSeatByIdService(
    flightId: string,
    seatNumber: string,
): Promise<ServiceResponse<any>> {
    try {
        const seat = await db.orm.public.Seat.where({
            flightId: flightId,
            seatNumber: seatNumber,
        }).first();
        if (!seat) {
            return {
                success: false,
                error: "Seat not found",
            };
        }
        return {
            success: true,
            data: seat,
            error: null,
        };
    } catch (error) {
        return {
            success: false,
            error: "Error fetching seat by ID",
        };
    }
}

export async function bookSeatService(
    userId: string,
    flightId: string, 
    seatNumber: string
): Promise<ServiceResponse<any>> {
    try {
        console.log(`Booking seat ${seatNumber} for flight ${flightId}`);
        const seat = await db.orm.public.Seat.where({
            userId: userId, // Only seats reserved by the user can be booked
            status: "RESERVED" as SeatStatus, // Only reserved seats can be booked
            flightId: flightId,
            seatNumber: seatNumber,
        })
        .update({
            status: "TAKEN" as SeatStatus,
        });
        if (!seat) {
            return {
                success: false,
                error: "Seat not found",
            };
        }
        return {
            success: true,
            data: seat,
        };
    }
    catch(error) {
        return {
            success: false,
            error: "Error buying seat.",
        }
    }
}

// module.exports = {
//     getSeatsService,
//     reserveSeatService,
//     getSeatByIdService,
//     bookSeatService,
// };
