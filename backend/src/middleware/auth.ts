import { checkKeyExists, saveKey } from '../services/keyService';
import { Request, Response, NextFunction } from 'express';

export const validateIdempotencyKey = async (req: Request, res: Response, next: NextFunction) => {
    const idempotencyKey = req.header('Idempotency-Key');
    if(idempotencyKey) {
        const keyExists = await checkKeyExists(idempotencyKey);
        if(keyExists) {
            return res.status(409).json({ error: 'Bereits angefragt. 10 Sekunden Cooldown.' });
        }
        const saveKeyResponse = await saveKey(idempotencyKey);
        if(!saveKeyResponse.success) {
            return res.status(500).json({ error: 'Fehler beim Speichern des Idempotency-Keys.' });
        }
    }
    next();
}