import {  Request, Response } from 'express';
import { saveUser, checkExistence } from '../services/userService';

export const register = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        const result = await saveUser(firstName, lastName, email, password);
        if(!result.success) {
            return res.status(500).json({ error: result.error });
        }
        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Error registering user:', error);
        return res.status(500).json({ error: error });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        // Hier sollte die Logik für die Benutzeranmeldung implementiert werden.
        // Zum Beispiel: Überprüfen, ob der Benutzer existiert, das Passwort überprüfen usw.
        const loginTry = await checkExistence(email, password);
        if (!loginTry.success) {
            return res.status(401).json({ error: loginTry.error });
        }
        return res.status(200).json(loginTry.data);
    } catch (error) {
        return res.status(500).json({ error: error });
    }
}