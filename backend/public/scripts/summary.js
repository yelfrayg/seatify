const selectedFlightId = sessionStorage.getItem('selectedFlightId');
const selectedSeatNumber = sessionStorage.getItem('selectedSeat');

const selectedSeatElement = document.getElementById('seat-number');
const selectedFlightElement = document.getElementById('flight-id');
const bookingBtn = document.getElementById('confirm-booking');

if (selectedSeatElement && selectedFlightElement) {
    selectedSeatElement.textContent = selectedSeatNumber || '—';
    selectedFlightElement.textContent = selectedFlightId || '—';
}

if(selectedFlightId && selectedSeatNumber) {
    bookingBtn.addEventListener('click', async () => {
        bookingBtn.innerHTML = `Booking...`;
        console.log(`Booking seat ${selectedSeatNumber} for flight ${selectedFlightId}`);

        const response = await fetch(`/api/seats/book/${selectedFlightId}/${selectedSeatNumber}`, {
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