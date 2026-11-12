import { Request, Response } from "express";
import {
    getSeatsService,
    reserveSeatService,
    getSeatByIdService,
    bookSeatService,
} from "../services/seatService";
import { updateKeyResponse } from "../services/keyService";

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
        const userId = req.header("User-Id"); // Assuming userId is sent in the request body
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
        const reservedSeat = await reserveSeatService(
            userId as string,
            flightId as string,
            seatId as string,
            currentSeatVersion,
        );
        if (!reservedSeat.success) {
            await updateKeyResponse(req.header("Idempotency-Key") as string, { error: reservedSeat.error });
            return res.status(409).json({ error: reservedSeat.error });
        }
        await updateKeyResponse(req.header("Idempotency-Key") as string, reservedSeat);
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