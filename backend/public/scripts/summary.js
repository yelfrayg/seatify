const pathSegments = window.location.pathname.split('/').filter(Boolean);
const selectedFlightId = pathSegments[1] || sessionStorage.getItem('selectedFlightId');
const selectedSeatId = pathSegments[2];

const selectedSeatElement = document.getElementById('seat-number');
const selectedFlightElement = document.getElementById('flight-id');
const bookingBtn = document.getElementById('confirm-booking');

if (selectedFlightElement) {
    selectedFlightElement.textContent = selectedFlightId || '—';
}

async function loadSelectedSeat() {
    if (!selectedFlightId || !selectedSeatId) {
        return;
    }

    const response = await fetch(`/api/seats/${selectedFlightId}`);
    const result = await response.json();
    const seat = result.data?.find((item) => item.id === selectedSeatId);

    if (seat && selectedSeatElement) {
        selectedSeatElement.textContent = seat.seatNumber;
        sessionStorage.setItem('selectedSeat', seat.seatNumber);
        sessionStorage.setItem('selectedFlightId', selectedFlightId);
    }
}

loadSelectedSeat();

if (selectedFlightId && selectedSeatId) {
    bookingBtn.addEventListener('click', async () => {
        bookingBtn.innerHTML = `Booking...`;
        console.log(`Booking seat ID ${selectedSeatId} for flight ${selectedFlightId}`);

        const response = await fetch(`/api/seats/book/${selectedFlightId}/${selectedSeatId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Idempotency-Key': localStorage.getItem('idempotencyKey') || '',
                'User-Id': localStorage.getItem('userId') || '',
                'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
            },
        });
        const data = await response.json();
        console.log(data);
        if (data.success) {
            setTimeout(() => {
                bookingBtn.innerHTML = `Booking confirmed!`;
                bookingBtn.style.backgroundColor = 'green';
                const ticketInfo = document.getElementById('ticket-info');
                ticketInfo.classList.add('show');
            }, 2000);
        }
    })
}