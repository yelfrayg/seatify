import dotenv from "dotenv";
import { ServiceResponse, SeatStatus, IdempotencyKeyStatus } from "../../types";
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
    idempotencyKey: string, // The idempotency key provided by the client
    requestHash: string // The hash of the request body to ensure the same request is being retried. Consists of method, path, and body.
): Promise<ServiceResponse<any>> {
    // Merkt sich, ob schon ein PROCESSING-Eintrag angelegt wurde,
    // damit wir ihn bei einem Fehler sauber auf FAILED setzen können.
    let createdKeyId: string | undefined;

    try {
        const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

        console.log(
            `Reserving seat ${seatNumber} for flight ${flightId} by user ${userId} with current version ${currentVersion}`
        );

        await delay(7000); // Simulate a delay for testing (e.g., a payment processing delay or other async operation)

        // 3. Sitzprüfung und Reservierung innerhalb einer Transaktion
        const txResult = await db.transaction(async (tx: any) => {
            const existingSeat = await tx.orm.public.Seat.where({
                flightId: flightId,
                seatNumber: seatNumber,
            }).first();

            if (!existingSeat) {
                return {
                    success: false,
                    statusCode: 404,
                    error: "Seat not found",
                };
            }

            const now = new Date();

            // Prüfen, ob der Sitz bereits durch denselben User reserviert ist
            if (
                existingSeat.status === ("RESERVED" as SeatStatus) &&
                existingSeat.userId === userId
            ) {
                return {
                    success: true,
                    statusCode: 200,
                    data: existingSeat,
                };
            }

            // Prüfen, ob ein anderer User den Sitz aktuell (innerhalb der letzten 10 Min.) reserviert hat
            if (
                existingSeat.status === ("RESERVED" as SeatStatus) &&
                existingSeat.userId !== userId &&
                existingSeat.reservedAt &&
                now.getTime() - new Date(existingSeat.reservedAt).getTime() < 1000 * 60 * 10
            ) {
                return {
                    success: false,
                    statusCode: 409,
                    error: `Seat ${seatNumber} is already reserved by another user.`,
                };
            }

            // Sitz nur aktualisieren, wenn er frei ist und die Version übereinstimmt
            const updatedSeat = await tx.orm.public.Seat.where({
                id: existingSeat.id,
                flightId: flightId,
                seatNumber: seatNumber,
                status: "FREE" as SeatStatus,
                version: currentVersion,
            }).update({
                status: "RESERVED" as SeatStatus,
                userId: userId,
                version: currentVersion + 1,
                reservedAt: now,
            });

            if (!updatedSeat || updatedSeat.version !== currentVersion + 1) {
                return {
                    success: false,
                    statusCode: 409,
                    error: `Seat ${seatNumber} has already been reserved by another user.`,
                };
            }

            return {
                success: true,
                statusCode: 200,
                data: updatedSeat,
            };
        });

        // 4. Wenn die Reservierung fehlgeschlagen ist, Key direkt auf FAILED setzen
        if (!txResult.success) {
            const keyFilter = createdKeyId
                ? { id: createdKeyId }
                : { user_id: userId, key_value: idempotencyKey };

            await db.orm.public.IdempotentKey.where(keyFilter).update({
                status: "FAILED" as IdempotencyKeyStatus,
                status_code: txResult.statusCode,
            });

            return {
                success: false,
                statusCode: txResult.statusCode,
                error: txResult.error,
            };
        }

        // 5. Bei Erfolg Key auf COMPLETED setzen
        const keyFilter = createdKeyId
            ? { id: createdKeyId }
            : { user_id: userId, key_value: idempotencyKey };

        await db.orm.public.IdempotentKey.where(keyFilter).update({
            status: "COMPLETED" as IdempotencyKeyStatus,
            status_code: txResult.statusCode,
        });

        return {
            success: true,
            statusCode: txResult.statusCode,
            data: txResult.data,
        };
    } catch (error) {
        console.error("Error in reserveSeatService:", error);

        return {
            success: false,
            statusCode: 500,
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
        const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        await delay(7000); // Simulate a delay for testing (e.g., a payment processing delay or other async operation)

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
        const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        await delay(5000); // Simulate a delay for testing (e.g., a payment processing delay or other async operation)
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