import { Router } from 'express';
import { getSeats, reserveSeat } from '../controllers/seatController';
import { validateIdempotencyKey } from '../middleware/auth';

const router = Router();

router.get('/:flightId', getSeats);
router.put('/action/:flightId', reserveSeat);

export default router;