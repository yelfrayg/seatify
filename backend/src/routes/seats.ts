import { Router } from 'express';
import { getSeats, reserveSeat, bookSeat } from '../controllers/seatController';
import { validateIdempotencyKey } from '../middleware/auth';

const router = Router();

router.get('/:flightId', validateIdempotencyKey, getSeats);
router.put('/reserve/:flightId/:seatId', validateIdempotencyKey, reserveSeat);
router.put('/book/:flightId/:seatId', validateIdempotencyKey, bookSeat);

export default router;