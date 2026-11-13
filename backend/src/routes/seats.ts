import { Router } from 'express';
import { getSeats, reserveSeat, bookSeat } from '../controllers/seatController';
import { validateJWT } from '../middleware/auth';

const router = Router();

router.get('/:flightId', getSeats);
router.put('/reserve/:flightId/:seatId', validateJWT, reserveSeat);
router.put('/book/:flightId/:seatId', validateJWT, bookSeat);

export default router;