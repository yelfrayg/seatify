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
        const seats = await db.orm.public.Seat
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
        .where({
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

        const now = new Date();
        // A reservation can be resumed by its owner without trying to reserve it again.
        if (
            (existingSeat.status === ("RESERVED" as SeatStatus) &&
            existingSeat.userId === userId)
        ) {
            return {
                success: true,
                data: existingSeat,
            };
        }
        else if (
            existingSeat.status === ("RESERVED" as SeatStatus) &&
            existingSeat.reservedAt &&
            (now.getTime() - existingSeat.reservedAt.getTime()) < 1000 * 60 * 10 // 10 minutes
        ) {
            return {
                success: false,
                error: `Seat ${seatNumber} is already reserved by another user.`,
            };
        }

        const seat = await db.orm.public.Seat.where({
            id: existingSeat.id,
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
    seatIdentifier: string,
): Promise<ServiceResponse<any>> {
    try {
        let seat = await db.orm.public.Seat
            .where({
                flightId: flightId,
                id: seatIdentifier,
            })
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
            .first();

        if (!seat) {
            seat = await db.orm.public.Seat
                .where({
                    flightId: flightId,
                    seatNumber: seatIdentifier,
                })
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
                .first();
        }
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
    seatIdentifier: string
): Promise<ServiceResponse<any>> {
    try {
        let existingSeat = await db.orm.public.Seat
            .where({
                id: seatIdentifier,
                flightId: flightId,
            })
            .first();

        if (!existingSeat) {
            existingSeat = await db.orm.public.Seat
                .where({
                    seatNumber: seatIdentifier,
                    flightId: flightId,
                })
                .first();
        }

        if (!existingSeat) {
            return {
                success: false,
                error: "Seat not found",
            };
        }

        console.log(`Booking seat ${existingSeat.seatNumber} for flight ${flightId}, with userId: ${userId}, current status: ${existingSeat.status}, current version: ${existingSeat.version}`);
        const seat = await db.orm.public.Seat.where({
            id: existingSeat.id,
            userId: userId,
            status: "RESERVED" as SeatStatus,
            flightId: flightId,
        })
        .update({
            status: "TAKEN" as SeatStatus,
        });
        if (!seat) {
            return {
                success: false,
                error: "Sie müssen den Sitzplatz zuerst reservieren, bevor Sie ihn buchen können.",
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

export async function cancelReservationService(
    userId: string,
    flightId: string,
    seatIdentifier: string
): Promise<ServiceResponse<any>> {
    try {
        const cancelledSeat = await db.orm.public.Seat.where({
            flightId: flightId,
            userId: userId,
            id: seatIdentifier,
        })
        .update({
            status: "FREE" as SeatStatus,
            userId: null,
            reservedAt: null,
        });

        if (!cancelledSeat) {
            return {
                success: false,
                error: "Error canceling reservation",
            };
        }
        return {
            success: true,
            data: cancelledSeat,
        };
    } catch (error) {
        return {
            success: false,
            error: "Error canceling reservation",
        };
    }
}