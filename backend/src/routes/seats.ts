import { Router } from 'express';
import { getSeats, reserveSeat, bookSeat, cancelReservation } from '../controllers/seatController';
import { validateJWT, checkUserId } from '../middleware/auth';
import { idempotencyMiddleware } from '../utils/idempotencyHelper';

const router = Router();

router.get('/:flightId', getSeats);
router.put('/reserve/:flightId/:seatId', validateJWT, checkUserId, idempotencyMiddleware, reserveSeat);
router.put('/book/:flightId/:seatId', validateJWT, checkUserId, idempotencyMiddleware, bookSeat);
router.put('/cancel/:flightId/:seatId', validateJWT, checkUserId, idempotencyMiddleware, cancelReservation);

export default router;