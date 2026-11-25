import { formatTime, getTimeDifference } from './summary.js';

document.addEventListener('DOMContentLoaded', async () => {
    await getUserFlights()
});

async function getUserFlights() {
    const userId = localStorage.getItem('userId');
    const jwtToken = localStorage.getItem('jwtToken');
    const bookingCounter = document.querySelector('.booking-count');
    const listContainer = document.querySelector('.bookings-list');
    const reservationCounter = document.querySelector('.reservation-count');
    const reservationContainer = document.querySelector('.reservation-list');

    try {
        const response = await fetch(`/api/users/${userId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${jwtToken}`,
                'User-Id': userId || ''
            },
        })
        const data = await response.json();
        console.log('Fetched bookings:', data);
        if (!response.ok) {
            throw new Error(data.error || 'Could not fetch bookings');
        }

        const bookings = data.filter((booking) => booking.status === 'TAKEN');
        const reservations = data.filter((booking) => booking.status === 'RESERVED');

        switch (bookings.length) {
            case 0:
                bookingCounter.textContent = 'No bookings yet';
                listContainer.innerHTML = '<li class="reservation-empty">No purchased seats found.</li>';
                break;
            case 1:
                bookingCounter.textContent = '1 booking';
                break;
            default:
                bookingCounter.textContent = `${bookings.length} bookings`;
        }

        switch (reservations.length) {
            case 0:
                reservationCounter.textContent = 'No reservations';
                reservationContainer.innerHTML = '<li class="reservation-empty">No reservations yet.</li>';
                break;
            case 1:
                reservationCounter.textContent = '1 reservation';
                break;
            default:
                reservationCounter.textContent = `${reservations.length} reservations`;
        }

        if (bookings.length > 0) {
            listContainer.innerHTML = '';
            listContainer.append(...bookings.map(createBookingCard));
        }
        if (reservations.length > 0) {
            reservationContainer.innerHTML = '';
            reservationContainer.append(...reservations.map(createBookingCard));
        }
    } catch (error) {
        listContainer.innerHTML = '<p class="error-message">Error fetching user flights. Please try again later.</p>';
        reservationContainer.innerHTML = '<li class="reservation-empty">Error fetching reservations.</li>';
    }
}

function createBookingCard(booking) {
    const card = document.createElement('li');
    card.classList.add('booking-card');

    const isReservation = booking.status === 'RESERVED';
    card.innerHTML = `
        <div class="booking-card-header">
            <span class="booking-status">${isReservation ? 'Reserved' : 'Purchased'}</span>
            <span class="booking-reference">${booking.id}</span>
        </div>
        <div class="booking-route">
            <div class="booking-airport">
                <strong>${booking.flight.startIATA}</strong>
                <span>${booking.flight.startFull}</span>
            </div>
            <div class="booking-line">
                <span>${getTimeDifference(booking.flight.departureTime, booking.flight.arrivalTime)}</span>
                <i></i>
            </div>
            <div class="booking-airport booking-airport-arrival">
                <strong>${booking.flight.endIATA}</strong>
                <span>${booking.flight.endFull}</span>
            </div>
        </div>
        <div class="booking-card-footer">
            <div class="booking-detail">
                <span>Flight number</span>
                <strong>${booking.flightId}</strong>
            </div>
            <div class="booking-detail">
                <span>Reserved seat</span>
                <strong>${booking.seatNumber}</strong>
            </div>
        </div>
    `;
    card.addEventListener('click', () => {
        window.location.href = `/summary/${booking.flightId}/${booking.id}`;
    });
    return card;
}