import {  Request, Response } from 'express';
import { saveUser, checkExistence, getBookingsByUserId } from '../services/userService';

export const register = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        const result = await saveUser(firstName, lastName, email, password);
        if(!result.success) {
            return res.status(500).json({ error: result.error });
        }
        return res.status(201).json(result);
    } catch (error) {
        console.error('Error registering user:', error);
        return res.status(500).json({ error: error });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const loginTry = await checkExistence(email, password);
        if (!loginTry.success) {
            return res.status(401).json({ error: loginTry.error });
        }
        return res.status(200).json(loginTry.data);
    } catch (error) {
        return res.status(500).json({ error: error });
    }
}

export async function fetchBookings(req: Request, res: Response) {
    try {
        const { userId } = req.params;
        const bookings = await getBookingsByUserId(userId as string);
        if (!bookings.success) {
            return res.status(404).json({ error: bookings.error });
        }
        return res.status(200).json(bookings.data);
    } catch (error) {
        return res.status(500).json({ error: "Error fetching bookings" });
    }
}