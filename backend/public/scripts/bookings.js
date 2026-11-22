
const TARGET_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ&start_radio=1';

document.addEventListener('DOMContentLoaded', async () => {
    await getUserFlights()
    createTickets()
});

async function getUserFlights() {
    const userId = localStorage.getItem('userId');
    const jwtToken = localStorage.getItem('jwtToken');
    const bookingCounter = document.querySelector('.booking-count');
    const listContainer = document.querySelector('.bookings-list');

    try {
        const response = await fetch(`/api/users/${userId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${jwtToken}`,
            },
        })
        const data = await response.json();
        console.log('Fetched bookings:', data);
        const bookingCount = data.length;
        switch (bookingCount) {
            case 0:
                bookingCounter.textContent = 'No bookings yet';
                listContainer.innerHTML = '<p class="error-message">No bookings found.</p>';
                break;
            case 1:
                bookingCounter.textContent = '1 booking';
                break;
            default:
                bookingCounter.textContent = `${bookingCount} bookings`;
        }

        data.forEach((b, i) => {
            const bookingCard = document.createElement('li');
            bookingCard.classList.add('booking-card');
            bookingCard.innerHTML = `
                <div class="booking-card-header">
                    <span class="booking-status">PAYED</span>
                    <span class="booking-reference">Booking #${String(i + 1).padStart(4, '0')}</span>
                </div>
                <div class="booking-route">
                    <div class="booking-airport">
                        <span class="booking-time">08:00</span>
                        <strong>FRA</strong>
                        <span>Frankfurt</span>
                    </div>
                    <div class="booking-line">
                        <span>2h 30min</span>
                        <i></i>
                    </div>
                    <div
                        class="booking-airport booking-airport-arrival"
                    >
                        <span class="booking-time">10:30</span>
                        <strong>ARN</strong>
                        <span>Stockholm</span>
                    </div>
                </div>
                <div class="booking-card-footer">
                    <div class="booking-detail">
                        <span>Flight</span>
                        <strong>${b.flightId}</strong>
                    </div>
                    <div class="booking-detail">
                        <span>Seat</span>
                        <strong>${b.seatNumber}</strong>
                    </div>
                    <div class="booking-detail">
                        <span>Class</span>
                        <strong>Economy</strong>
                    </div>
                    <div class="booking-detail">
                        <span>Download</span>
                        <strong>PDF</strong>
                    </div>
                </div>
                <div class="booking-card-qrcode">
                    <p class="show-ticket">Show ticket</p>
                </div>
                <div class = "qrcode-wrapper">
                    <div class="qrcode-field"></div>
                </div>
            `
            listContainer.appendChild(bookingCard);
        })
    } catch (error) {
        listContainer.innerHTML = '<p class="error-message">Error fetching user flights. Please try again later.</p>';
    }
}

function createTickets() {
    const ticketButtons = document.querySelectorAll('.show-ticket');
    const qrCodeElements = document.querySelectorAll('.qrcode-field');

    qrCodeElements.forEach((element) => {
        new QRCode(element, {
            text: TARGET_URL,
            width: 256,
            height: 256,
        });
    });

    ticketButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const qrcodeWrapper = button.closest('.booking-card').querySelector('.qrcode-wrapper');
            qrcodeWrapper.classList.toggle('show');
        });
    });
}