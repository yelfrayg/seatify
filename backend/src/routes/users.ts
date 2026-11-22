import { Router } from 'express';
import { validateJWT } from '../middleware/auth';
import { register, login, fetchBookings } from '../controllers/userController';

const router = Router();

router.post('/register', register)
router.post('/login', login)
router.get('/:userId', validateJWT, fetchBookings)

export default router;