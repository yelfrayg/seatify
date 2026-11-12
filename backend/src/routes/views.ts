import { Router } from 'express';

const router = Router();
const PATH_TO_PUBLIC = __dirname + '/../../public/views';

router.get('/', (req, res) => {
    res.sendFile('index.html', { root: PATH_TO_PUBLIC });
});

router.get('/flights', (req, res) => {
    res.sendFile('flights.html', { root: PATH_TO_PUBLIC });
});

router.get('/flights/:id/seats', (req, res) => {
    res.sendFile('seats.html', { root: PATH_TO_PUBLIC });
});

router.get('/flights/:id/seats/:seatId', (req, res) => {
    res.sendFile('seat-details.html', { root: PATH_TO_PUBLIC });
})

router.get('/summary/:flightId/:seatId', (req, res) => {
    res.sendFile('summary.html', { root: PATH_TO_PUBLIC });
});

router.get('/bookings', (req, res) => {
    res.sendFile('user-bookings.html', { root: PATH_TO_PUBLIC });
});


export default router