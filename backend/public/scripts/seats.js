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
    console.log('Table for flight: ', seatsData[0].flight);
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

        seatElement.addEventListener('click', async () => {
            document.getElementById('selected-seat').innerHTML = `<span class="selected-seat-element">${seat.seatNumber}</span>`;
            // Erst alle anderen Sitze die selected haben entfernen:
            const allSelectedSeats = document.querySelectorAll('.seat.selected');
            allSelectedSeats.forEach(s => s.classList.remove('selected'));
            seatElement.classList.add("selected")
            console.log('Füge selected hinzu')
            document.getElementById('select-seat').disabled = false;
            const summaryButton = document.getElementById('select-seat');

            summaryButton.addEventListener('click', async () => {
                // if (summaryButton.disabled) {
                //     return;
                // }
                // summaryButton.disabled = true;
                summaryButton.innerHTML = `Reserving...`;
                const idempotencyKey = crypto.randomUUID();

                console.log(`Reserving seat ${seat.seatNumber} for flight ${flightId}`);
                console.log(`Seat status: ${seatElement.getAttribute('data-seat-status')}`);

                console.log(`Seat ${seat.seatNumber} is free, proceeding with reservation.`);
                const response = await fetch(`/api/seats/reserve/${flightId}/${seat.seatNumber}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Idempotency-Key': idempotencyKey,
                        'User-Id': localStorage.getItem('userId') || '',
                        'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
                    },
                })
                const data = await response.json();
                console.log(data);
                if (data.success) {
                    setTimeout(() => {
                        summaryButton.innerHTML = `Seat ${seat.seatNumber} reserved!`;
                        seat.disabled = true;
                        seatElement.classList.remove('free');
                        seatElement.classList.add('reserved');
                    }, 2000);
                    summaryButton.innerHTML = `Go to summary!`;
                    sessionStorage.setItem('selectedSeat', seat.seatNumber);
                    sessionStorage.setItem('selectedFlightId', flightId);
                    window.location.href = `/summary/${flightId}/${seat.id}`;
                    return
                } else {
                    warningsList.innerHTML = '';
                    const warningMessage = document.createElement('li');
                    warningMessage.classList.add('warning-message');
                    warningMessage.textContent = data.error.error || 'Failed to reserve seat. Please try again.';
                    warningsList.appendChild(warningMessage);
                    requestAnimationFrame(() => {
                        warningMessage.classList.add('show');
                    });
                    setTimeout(() => {
                        warningMessage.classList.remove('show');
                    }, 5000);

                    summaryButton.disabled = false;
                    summaryButton.innerHTML = 'Reserve seat';
                }

            })
        })

        const seatLetter = seat.seatNumber.replace(/^\d+/, '');
        if (seatLetter === 'D') {
            const rowBreak = document.createElement('div');
            rowBreak.classList.add('aisle');
            seatsContainer.appendChild(rowBreak);
        }

        seatsContainer.appendChild(seatElement);
    })
})