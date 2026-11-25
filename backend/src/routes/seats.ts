import { Router } from 'express';
import { getSeats, reserveSeat, bookSeat, cancelReservation } from '../controllers/seatController';
import { validateJWT, checkUserId } from '../middleware/auth';

const router = Router();

router.get('/:flightId', getSeats);
router.put('/reserve/:flightId/:seatId', validateJWT, checkUserId, reserveSeat);
router.put('/book/:flightId/:seatId', validateJWT, checkUserId, bookSeat);
router.put('/cancel/:flightId/:seatId', validateJWT, checkUserId, cancelReservation);

export default router;