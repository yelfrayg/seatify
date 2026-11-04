async function fetchSeats(flightId) {
    try {
        const response = await fetch(`/api/seats/${flightId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch seats');
        }
        const data = await response.json();
        console.log(data);
        if(!data.data) {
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
    if (seatsData === 1) {
        seatsContainer.textContent = 'Error fetching seats. Please try again later.';
        return;
    }

    seatsContainer.replaceChildren();
    seatsData.sort((a, b) => a.id - b.id);
    console.log(seatsData);
    seatsData.forEach((seat, index) => {
        const seatElement = document.createElement('div');
        seatElement.classList.add('seat');
        if(seat.status === 'FREE') {
            seatElement.classList.add('free');
        } else if(seat.status === 'RESERVED') {
            seatElement.classList.add('reserved');
        } else if(seat.status === 'TAKEN') {
            seatElement.classList.add('taken');
        }
        seatElement.textContent = seat.seatNumber;

        if (index % 6 === 3) {
            const rowBreak = document.createElement('div');
            rowBreak.classList.add('aisle');
            seatsContainer.appendChild(rowBreak);
        }

        seatsContainer.appendChild(seatElement);
    })
})