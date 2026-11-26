async function fetchSeats(flightId) {
    try {
        const response = await fetch(`/api/seats/${flightId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch seats');
        }
        const data = await response.json();
        if (!data.data) {
            return [];
        }
        return data.data;
    } catch (error) {
        return 1
    }
}

function getFlightIdFromUrl() {
    // http://localhost:3000/seats/LH400/seats
    const pathSegments = window.location.pathname.split('/');
    const flightIdIndex = pathSegments.indexOf('seats') - 1;
    return pathSegments[flightIdIndex];
}

let currentSelectedSeat = null;
let activeIdempotencyKey = null;

document.addEventListener("DOMContentLoaded", async () => {
    const flightId = getFlightIdFromUrl();
    const seatsData = await fetchSeats(flightId);
    const seatsContainer = document.getElementById('deck');
    const warningsList = document.querySelector('.warnings-list');

    if (seatsData === 1) {
        seatsContainer.textContent = 'Error fetching seats. Please try again later.';
        return;
    }

    seatsContainer.replaceChildren();
    seatsData.sort((a, b) => {
        const rowA = Number.parseInt(a.seatNumber, 10);
        const rowB = Number.parseInt(b.seatNumber, 10);
        if (rowA !== rowB) {
            return rowA - rowB;
        }
        return a.seatNumber.localeCompare(b.seatNumber);
    });

    console.table(seatsData);
    if (seatsData.length > 0) {
        console.log('Table for flight: ', seatsData[0].flight);
    }

    const selectSeatButton = document.getElementById('select-seat');

    seatsData.forEach((seat) => {
        const seatElement = document.createElement('div');
        seatElement.classList.add('seat');

        if (seat.status === 'FREE') {
            seatElement.classList.add('free');
        } else if (seat.status === 'RESERVED') {
            seatElement.classList.add('reserved');
        } else if (seat.status === 'TAKEN') {
            seatElement.classList.add('taken');
        }

        seatElement.textContent = seat.seatNumber;
        seatElement.setAttribute('data-seat-status', seat.status);
        seatElement.setAttribute('data-seat-id', seat.id);
        seatElement.setAttribute('data-seat-number', seat.seatNumber);

        if (seat.status === 'TAKEN') {
            seatElement.style.pointerEvents = 'none';
        }

        seatElement.addEventListener('click', () => {
            document.getElementById('selected-seat').innerHTML =
                `<span class="selected-seat-element">${seat.seatNumber}</span>`;

            document.querySelectorAll('.seat.selected').forEach((s) => {
                s.classList.remove('selected');
            });
            seatElement.classList.add('selected');

            // Wichtig: Ausgewählten Sitz speichern und neuen Key für diesen Sitz erzeugen
            currentSelectedSeat = seat;
            activeIdempotencyKey = crypto.randomUUID();

            selectSeatButton.disabled = false;
            selectSeatButton.innerHTML = 'Reserve seat';
        });

        const seatLetter = seat.seatNumber.replace(/^\d+/, '');
        if (seatLetter === 'D') {
            const rowBreak = document.createElement('div');
            rowBreak.classList.add('aisle');
            seatsContainer.appendChild(rowBreak);
        }

        seatsContainer.appendChild(seatElement);
    });

    setupSummaryButton(flightId, warningsList);
});

function setupSummaryButton(flightId, warningsList) {
    const summaryButton = document.getElementById('select-seat');
    if (!summaryButton) return;

    summaryButton.addEventListener('click', async () => {
        if (!currentSelectedSeat) return;

        if (!activeIdempotencyKey) {
            activeIdempotencyKey = crypto.randomUUID();
        }

        summaryButton.innerHTML = 'Reserving...';

        const response = await fetch(
            `/api/seats/reserve/${flightId}/${currentSelectedSeat.seatNumber}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Idempotency-Key': activeIdempotencyKey,
                    'User-Id': localStorage.getItem('userId') || '',
                    'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
                },
                body: JSON.stringify({
                    currentVersion: currentSelectedSeat.version,
                }),
            }
        );

        const data = await response.json();
        console.log(response.status, data);

        if (data.success) {
            activeIdempotencyKey = null;
            sessionStorage.setItem('selectedSeat', currentSelectedSeat.seatNumber);
            sessionStorage.setItem('selectedFlightId', flightId);
            window.location.href = `/summary/${flightId}/${currentSelectedSeat.id}`;
            return;
        }

        if (response.status === 409 && warningsList) {
            warningsList.innerHTML = `<li class="warning-message show">${data.error || 'Request is still being processed...'}</li>`;
            summaryButton.innerHTML = 'Processing...';
            return;
        }

        activeIdempotencyKey = null;
        if (warningsList) {
            warningsList.innerHTML = '';
            const warningMessage = document.createElement('li');
            warningMessage.classList.add('warning-message');
            warningMessage.textContent =
                data.error?.error || data.error || 'Failed to reserve seat. Please try again.';
            warningsList.appendChild(warningMessage);
            requestAnimationFrame(() => warningMessage.classList.add('show'));
            setTimeout(() => warningMessage.classList.remove('show'), 5000);
        }

        summaryButton.disabled = false;
        summaryButton.innerHTML = 'Reserve seat';
    });
}