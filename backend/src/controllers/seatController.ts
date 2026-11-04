import {  Request, Response } from 'express';
import { getSeatsService, reserveSeatService } from '../services/seatService';

export const getSeats = async (req: Request, res: Response) => {
    try {
        const { flightId } = req.params;
        console.log("Flight ID:", flightId);
        const seats = await getSeatsService(flightId as string);
        res.json(seats);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching seats' });
    }
};

export const reserveSeat = async (req: Request, res: Response) => {
    try {
        const { flightId } = req.params;
        const { seatId, action, currentVersion } = req.body;
        console.log(`Reserving seat ${seatId} for flight ${flightId} with action ${action} and version ${currentVersion}`);
        const result = await reserveSeatService(flightId as string, seatId as string, action as string, currentVersion as number);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error reserving seat' });
    }
};