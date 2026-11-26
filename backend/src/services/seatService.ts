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
        // 1. Prüfen, ob für diesen Benutzer + Key schon ein Eintrag existiert
        const existingIdempotentKey = await db.orm.public.IdempotentKey.where({
            user_id: userId,
            key_value: idempotencyKey,
        }).first();

        if (existingIdempotentKey) {
            const now = new Date();
            const isExpired =
                existingIdempotentKey.expires_at &&
                new Date(existingIdempotentKey.expires_at).getTime() <= now.getTime();

            // Nur nicht-abgelaufene Keys prüfen
            if (!isExpired) {
                // Derselbe Key darf nicht für einen anderen Request verwendet werden
                if (existingIdempotentKey.request_hash !== requestHash) {
                    return {
                        success: false,
                        statusCode: 422, // Unprocessable Entity
                        error: "Idempotency key already used with a different request",
                    };
                }

                // Request läuft gerade noch
                if (existingIdempotentKey.status === "PROCESSING") {
                    return {
                        success: false,
                        statusCode: 409, // Conflict
                        error: "Request is still being processed",
                    };
                }

                // Request wurde bereits erfolgreich abgeschlossen -> Ergebnis zurückgeben
                if (existingIdempotentKey.status === "COMPLETED") {
                    const seat = await db.orm.public.Seat.where({
                        flightId: flightId,
                        seatNumber: seatNumber,
                    }).first();

                    return {
                        success: true,
                        statusCode: existingIdempotentKey.status_code ?? 200,
                        data: seat ?? existingIdempotentKey,
                    };
                }
            }
        }

        // 2. Neuen Eintrag mit Status PROCESSING anlegen (24 Stunden gültig)
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

        try {
            const createIK_entry = await db.orm.public.IdempotentKey.create({
                user_id: userId,
                key_value: idempotencyKey,
                request_hash: requestHash,
                status: "PROCESSING" as IdempotencyKeyStatus,
                status_code: null,
                expires_at: expiresAt,
            });
            createdKeyId = createIK_entry?.id;
        } catch (err) {
            // Falls zwei Requests gleichzeitig denselben Key anlegen wollen
            return {
                success: false,
                statusCode: 409, // Conflict
                error: "Concurrent request with the same Idempotency-Key detected.",
            };
        }

        console.log(
            `Reserving seat ${seatNumber} for flight ${flightId} by user ${userId} with current version ${currentVersion}`
        );

        await delay(3000); // Simulate a delay for testing (e.g., a payment processing delay or other async operation)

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

        // Falls ein unerwarteter Fehler auftritt und schon ein Key angelegt wurde: auf FAILED setzen
        if (createdKeyId) {
            try {
                await db.orm.public.IdempotentKey.where({ id: createdKeyId }).update({
                    status: "FAILED" as IdempotencyKeyStatus,
                    status_code: 500,
                });
            } catch (cleanupError) {
                console.error("Failed to mark idempotency key as FAILED:", cleanupError);
            }
        }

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