import { Request, Response } from "express";
import {
    getSeatsService,
    reserveSeatService,
    getSeatByIdService,
    bookSeatService,
    cancelReservationService,
} from "../services/seatService";
import { buildRequestHash } from "../utils/idempotencyHelper";

export const getSeats = async (req: Request, res: Response) => {
    try {
        const { flightId } = req.params;
        console.log("Flight ID:", flightId);
        const seats = await getSeatsService(flightId as string);
        return res.json(seats);
    } catch (error) {
        return res.status(500).json({ error: "Error fetching seats" });
    }
};

export const reserveSeat = async (req: Request, res: Response) => {
    try {
        const userId = req.header("User-Id");
        const idempotencyKey = req.header("Idempotency-Key");
        if (!userId) {
            return res.status(400).json({ error: "Login required in to reserve a seat." });
        }
        const { flightId, seatId } = req.params;
        const selectSeat = await getSeatByIdService(
            flightId as string,
            seatId as string,
        );
        if (!selectSeat.success) {
            return res.status(404).json({ error: "Seat not found" });
        }

        const currentSeatVersion = selectSeat.data.version;
        const requestHash = buildRequestHash(req);
        const reservedSeat = await reserveSeatService(
            userId as string,
            flightId as string,
            selectSeat.data.seatNumber,
            currentSeatVersion,
            idempotencyKey as string,
            requestHash,
        );
        if (!reservedSeat.success) {
            return res.status(reservedSeat.statusCode || 500).json(reservedSeat.error || { error: "Error reserving seat" });
        }
        return res.status(200).json(reservedSeat);
    } catch (error) {
        return res.status(500).json({ error: "Error reserving seat" });
    }
};

export const bookSeat = async (req: Request, res: Response) => {
    try {
        const userId = req.header("User-Id"); // Assuming userId is sent in the request body
        if (!userId) {
            return res.status(400).json({ error: "Login required in to reserve a seat." });
        }
        const { flightId, seatId } = req.params;
        const booking = await bookSeatService(
            userId as string,
            flightId as string,
            seatId as string,
        );
        if (!booking.success) {
            return res.status(409).json({ error: booking.error });
        }
        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({ error: "Error booking seat" });
    }
};

export async function cancelReservation(req: Request, res: Response) {
    try {
        const userId = req.header("User-Id");
        const { flightId, seatId } = req.params;
        const cancel = await cancelReservationService(
            userId as string,
            flightId as string,
            seatId as string,
        );
        if (!cancel.success) {
            return res.status(409).json({ error: cancel.error });
        }
        res.status(200).json(cancel);
    }
    catch (error) {
        res.status(500).json({ error: "Error canceling reservation" });
    }
}