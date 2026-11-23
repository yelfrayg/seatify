require('dotenv').config();

import express from 'express';
import seatsRouter from './src/routes/seats';
import viewsRouter from './src/routes/views';
import usersRouter from './src/routes/users';
import flightsRouter from './src/routes/flights';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cors());

app.use('/api/seats', seatsRouter);
app.use('/api/users', usersRouter);
app.use('/api/flights', flightsRouter);

app.use(express.static(__dirname + '/public'));
app.use('/', viewsRouter);

app.listen(3000, () => {
    console.log('Server is running on port 3000');
})