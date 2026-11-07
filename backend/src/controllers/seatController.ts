import {  Request, Response } from 'express';
import { getSeatsService, reserveSeatService, getSeatByIdService, bookSeatService } from '../services/seatService';

export const getSeats = async (req: Request, res: Response) => {
    try {
        const { flightId } = req.params;
        console.log("Flight ID:", flightId);
        const seats = await getSeatsService(flightId as string);
        return res.json(seats);
    } catch (error) {
        return res.status(500).json({ error: 'Error fetching seats' });
    }
};

export const reserveSeat = async (req: Request, res: Response) => {
    try {
        const { flightId, seatId } = req.params;
        const { userId } = req.body; // Assuming userId is sent in the request body
        const selectSeat = await getSeatByIdService(flightId as string, seatId as string);
        if (!selectSeat.success) {
            return res.status(404).json({ error: 'Seat not found' });
        }
        const currentSeatVersion = selectSeat.data.version;
        const reservedSeat = await reserveSeatService(flightId as string, seatId as string, currentSeatVersion);
        if(!reservedSeat.success) {
            return res.status(409).json({ error: reservedSeat.error });
        }
        return res.status(200).json(reservedSeat);        
    } catch (error) {
        return res.status(500).json({ error: 'Error reserving seat' });
    }
};

export const bookSeat = async (req: Request, res: Response) => {
    try {
        const { flightId, seatId } = req.params;
        const booking = await bookSeatService(flightId as string, seatId as string);
        if(!booking.success) {
            return res.status(409).json({ error: booking.error });
        }
        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({ error: 'Error booking seat' });
    }
}