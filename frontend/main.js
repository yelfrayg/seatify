const grid = document.querySelector('.seating-grid');
const ROWS = 10;
const SEATS_PER_ROW = 6;
const SEAT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const takenSeats = [3, 5, 12, 18, 22, 30, 31, 35, 40, 42, 50];
const reserveBookingWrapper = document.querySelector('.reserve-booking-wrapper');
const selectedSeatInput = document.querySelector('.selected-seat-input');
const selectedSeatSummary = document.querySelector('.selected-seat-summary');
const abortBtn = document.querySelector('.abort-btn');

abortBtn.addEventListener('click', () => {
    const selectedSeat = document.querySelector('.seat.selected');
    if (selectedSeat) {
        selectedSeat.classList.remove('selected');
        selectedSeat.setAttribute('aria-pressed', 'false');
    }
    reserveBookingWrapper.classList.remove('active');
    selectedSeatInput.value = '';
    selectedSeatSummary.textContent = '';
});

for (let row = 0; row < ROWS; row++) {
    for (let position = 0; position < SEATS_PER_ROW; position++) {
        const seatIndex = row * SEATS_PER_ROW + position;
        const seatNumber = row + 1;
        const seatLabel = `${seatNumber}${SEAT_LETTERS[position]}`;
        const seat = document.createElement('button');
        seat.type = 'button';
        seat.classList.add('seat');
        seat.textContent = seatLabel;
        seat.dataset.seatNumber = seatLabel;
        seat.style.gridColumn = position < 3 ? position + 1 : position + 2;
        seat.setAttribute('aria-label', `Sitz ${seatLabel}`);
        seat.setAttribute('aria-pressed', 'false');
        seat.setAttribute('status', 'free');
        seat.addEventListener('click', () => {
            if(seat.classList.contains('taken')) {
                seat.setAttribute('status', 'taken');
                return; // Verhindert die Auswahl eines bereits belegten Sitzes
            }
            // Alle anderen Sitze deaktivieren
            const allSeats = document.querySelectorAll('.seat');
            allSeats.forEach(s => {
                if (s !== seat) {
                    s.classList.remove('selected');
                    s.setAttribute('aria-pressed', 'false');
                }
            })
            seat.classList.toggle('selected');
            reserveBookingWrapper.classList.toggle('active', seat.classList.contains('selected'));
            selectedSeatInput.value = seat.classList.contains('selected') ? seat.dataset.seatNumber : '';
            selectedSeatSummary.textContent = seat.classList.contains('selected') ? seat.dataset.seatNumber : '';
            seat.setAttribute('aria-pressed', seat.classList.contains('selected'));
        });
        if (takenSeats.includes(seatIndex + 1)) {
            seat.classList.add('taken');
            seat.setAttribute('aria-pressed', 'true');
        }
        grid.appendChild(seat);
    }
}
