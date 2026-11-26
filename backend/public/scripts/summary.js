const pathSegments = window.location.pathname.split('/').filter(Boolean);
const selectedFlightId = pathSegments[1] || sessionStorage.getItem('selectedFlightId');
const selectedSeatId = pathSegments[2];

const bookingSummary = document.querySelector('.booking-summary')

export function formatTime(timestamp) {
    return new Date(timestamp).toLocaleString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

export function getTimeDifference(start, end) {
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();

    const diffMinutes = Math.abs(endTime - startTime) / 60000;

    const hours = Math.floor(diffMinutes / 60);
    const minutes = Math.floor(diffMinutes % 60);

    return `${String(hours)}h ${String(minutes).padStart(2)}min`;
}

document.addEventListener("DOMContentLoaded", async _ => {

    async function loadSelectedSeat() {
        if (!selectedFlightId || !selectedSeatId) {
            return;
        }

        const response = await fetch(`/api/seats/${selectedFlightId}`);
        const result = await response.json();
        const seat = result.data?.find((item) => item.id === selectedSeatId);
        console.log(seat)

        if (seat) {
            sessionStorage.setItem('selectedSeat', seat.seatNumber);
            sessionStorage.setItem('selectedFlightId', selectedFlightId);

            bookingSummary.innerHTML = `
                    <div class="summary-header">
                        <div>
                            <span class="summary-kicker">Your itinerary</span>
                            <h2>Booking Summary</h2>
                        </div>
                        <span class="summary-status">${seat.status == 'TAKEN' ? 'Seat purchased' : 'Seat reserved'}</span>
                    </div>

                    <div class="flight-route">
                        <div class="route-point">
                            <span class="route-time">${formatTime(seat.flight.departureTime)}</span>
                            <strong>${seat.flight.startIATA}</strong>
                            <span>${seat.flight.startFull}</span>
                        </div>
                        <div class="route-connector">
                            <span>${getTimeDifference(seat.flight.departureTime, seat.flight.arrivalTime)}</span>
                            <i></i>
                        </div>
                        <div class="route-point route-point-arrival">
                            <span class="route-time">${formatTime(seat.flight.arrivalTime)}</span>
                            <strong>${seat.flight.endIATA}</strong>
                            <span>${seat.flight.endFull}</span>
                        </div>
                    </div>

                    <div class="summary-details">
                        <div class="summary-item">
                            <span>Flight</span>
                            <strong id="flight-id">${seat.flightId}</strong>
                        </div>
                        <div class="summary-item">
                            <span>Date</span>
                            <strong id="flight-date">${formatTime(seat.flight.departureTime)}</strong>
                        </div>
                        <div class="summary-item">
                            <span>Seat</span>
                            <strong id="seat-number">${seat.id}</strong>
                        </div>
                        <div class="summary-item">
                            <span>Travel class</span>
                            <strong id="flight-class">Economy</strong>
                        </div>
                    </div>

                    <div class="summary-footer">
                        <div class="total">
                            <span>Total fare</span>
                            <strong>120,15 €<span id="seat-price"></span></strong>
                        </div>
                        <div class="summary-actions">
                            ${seat.status == 'TAKEN' ?
                    `<button id="cancel-reservation">Cancel Booking</button>` :
                    `<button id="cancel-reservation">Cancel Reservation</button>
                                <button id="confirm-booking">Confirm Booking</button>`
                }
                        </div>
                    </div>
            `;

            const selectedSeatElement = document.getElementById('seat-number');
            const selectedFlightElement = document.getElementById('flight-id');
            if (selectedSeatElement) {
                selectedSeatElement.textContent = seat.seatNumber;
            }
            if (selectedFlightElement) {
                selectedFlightElement.textContent = seat.flightId;
            }

            await setUpBookingConfirmation()
            await cancelReservation()
        }
        else {
            bookingSummary.innerHTML = '<h2 style="color: black">Keine Buchung unter dieser ID gefunden. Weiterleitung zur Startseite...</h2>';
            setTimeout(() => {
                window.location.href = '/';
            }, 3000);
        }
    }

    loadSelectedSeat()

    async function setUpBookingConfirmation() {
        if (!selectedFlightId || !selectedSeatId) return;

        const bookingBtn = document.getElementById('confirm-booking');
        const cancelBtn = document.getElementById('cancel-reservation');

        if (!bookingBtn) {
            console.error('Confirm booking button could not be found.');
            return;
        }

        // Eigener Key nur für den Buchungsvorgang dieses Sitzes
        let bookingIdempotencyKey = crypto.randomUUID();

        bookingBtn.addEventListener('click', async () => {
            bookingBtn.textContent = 'Booking...';
            console.log(`Booking seat ID ${selectedSeatId} for flight ${selectedFlightId}`);

            const response = await fetch(`/api/seats/book/${selectedFlightId}/${selectedSeatId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Idempotency-Key': bookingIdempotencyKey,
                    'User-Id': localStorage.getItem('userId') || '',
                    'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
                },
            });
            const data = await response.json();
            console.log(response.status, data);

            if (data.success) {
                // Vorgang abgeschlossen -> Key verwerfen
                bookingIdempotencyKey = crypto.randomUUID();

                if (cancelBtn) cancelBtn.style.display = 'none';
                bookingBtn.innerHTML = 'Booking confirmed!';
                bookingBtn.style.backgroundColor = 'green';
                const ticketInfo = document.getElementById('ticket-info');
                if (ticketInfo) ticketInfo.classList.add('show');
                return;
            }

            // Bei 409 ("still being processed") denselben Key behalten, sonst für neuen Versuch erneuern
            if (response.status !== 409) {
                bookingIdempotencyKey = crypto.randomUUID();
            }

            bookingBtn.textContent = 'Confirm Booking';
        });
    }

    async function cancelReservation() {
        if (!selectedFlightId || !selectedSeatId) return;

        const cancelBtn = document.getElementById('cancel-reservation');
        const bookingButton = document.getElementById('confirm-booking');

        if (!cancelBtn) {
            console.error('Cancel reservation button could not be found.');
            return;
        }

        // Eigener Key nur für den Stornierungsvorgang dieses Sitzes
        let cancelIdempotencyKey = crypto.randomUUID();

        cancelBtn.addEventListener('click', async () => {
            cancelBtn.innerHTML = '<div class="loader"></div>';
            console.log(`Canceling reservation for seat ID ${selectedSeatId} and flight ${selectedFlightId}`);

            const response = await fetch(`/api/seats/cancel/${selectedFlightId}/${selectedSeatId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Idempotency-Key': cancelIdempotencyKey,
                    'User-Id': localStorage.getItem('userId') || '',
                    'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
                },
            });
            const data = await response.json();
            console.log(response.status, data);

            if (data.success) {
                cancelIdempotencyKey = crypto.randomUUID();

                cancelBtn.innerHTML = 'Reservation cancelled!';
                cancelBtn.style.backgroundColor = 'red';
                cancelBtn.style.color = 'white';
                if (bookingButton) bookingButton.style.display = 'none';

                setTimeout(() => {
                    window.location.href = `/flights/${selectedFlightId}/seats`;
                }, 3000);
                return;
            }

            if (response.status !== 409) {
                cancelIdempotencyKey = crypto.randomUUID();
            }

            cancelBtn.textContent = seatStatus === 'TAKEN' ? 'Cancel Booking' : 'Cancel Reservation';
        });
    }
})