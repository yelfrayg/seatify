import { Request, Response } from "express";
import {
    getFlightsService,
} from "../services/flightService";

export const getFlights = async (req: Request, res: Response) => {
    try {
        const { origin, destination } = req.query;
        const flights = await getFlightsService();
        return res.status(200).json(flights);
    } catch (error) {
        return res.status(500).json({ error: "Error fetching flights" });
    }
};