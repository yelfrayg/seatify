import { formatTime, getTimeDifference } from './summary.js';

console.log('Flights.js loaded');
const { origin, destination, date } = window.location.search
    .substring(1)
    .split('&')
    .reduce((acc, param) => {
        const [key, value] = param.split('=');
        acc[key] = value;
        return acc;
    }, {});

document.addEventListener('DOMContentLoaded', async () => {
    const flightsContainer = document.querySelector('.flight-list');

    try {
        const response = await fetch(`/api/flights?origin=${origin}&destination=${destination}`);
        const data = await response.json();
        console.log('Fetched flights data:', data);
        if(data.success) {
            const filteredFlights = data.data.filter(flight => flight.startIATA === origin && flight.endIATA === destination);
            if (filteredFlights.length > 0) {
                flightsContainer.innerHTML = filteredFlights.map(flight => `
                    <li class="single-flight">
                        <a href="/flights/${flight.flightNumber}/seats">
                            <section class="flight-info-wrapper">
                                <div class="flight-number">${flight.flightNumber}</div>
                                <div class="route">
                                    <div class="airport">
                                        <span class="city">${flight.startIATA}</span>
                                        <span class="code">${flight.startFull}</span>
                                    </div>
                                    <div class="route-details">
                                        <span class="route-line"></span>
                                        <span class="flight-times">${formatTime(flight.departureTime)} - ${formatTime(flight.arrivalTime)}</span>
                                        <span class="flight-duration">${getTimeDifference(flight.departureTime, flight.arrivalTime)}</span>
                                    </div>
                                    <div class="airport airport-arrival">
                                        <span class="city">${flight.endIATA}</span>
                                        <span class="code">${flight.endFull}</span>
                                    </div>
                                </div>
                            </section>
                            <section class="fare fare-economy">
                                <span class="fare-class">Economy</span>
                                <strong>120,15 €</strong>
                                <span class="fare-note">Einfacher Flug</span>
                            </section>
                            <section class="fare">
                                <span class="fare-class">Business</span>
                                <strong>190,55 €</strong>
                                <span class="fare-note">Einfacher Flug</span>
                            </section>
                            <section class="fare">
                                <span class="fare-class">First Class</span>
                                <strong>220,95 €</strong>
                                <span class="fare-note">Einfacher Flug</span>
                            </section>
                        </a>
                    </li>
                    `).join('');
            } else {
                    flightsContainer.innerHTML = `<p class="error-message">No flights found for this route.</p>`;
            }
        }
    } catch (error) {
        flightsContainer.innerHTML = `<p class="error-message">Error fetching flights. Please try again later.</p>`;
    }
})