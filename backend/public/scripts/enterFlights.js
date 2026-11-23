async function handleFlightRoutes() {
    try {
        const req = await fetch("/api/flights");
        const res = await req.json();
        if (res.success) {
            const flightRoutes = res.data;
            console.log("Fetched flight routes:", flightRoutes);

            const originSelect = document.getElementById("origin");
            const destinationSelect = document.getElementById("destination");
            const originList = document.getElementById("origin-routes");
            const destinationList = document.getElementById("destination-routes");

            const origins = new Map();
            const destinationsByOrigin = new Map();

            flightRoutes.forEach(route => {
                origins.set(route.startIATA, route.startFull);

                if (!destinationsByOrigin.has(route.startIATA)) {
                    destinationsByOrigin.set(route.startIATA, new Map());
                }
                destinationsByOrigin
                    .get(route.startIATA)
                    .set(route.endIATA, route.endFull);
            });

            originList.replaceChildren();
            destinationsByOrigin.forEach((_, origin) => {
                const originOption = document.createElement("option");
                originOption.value = origin;
                originOption.textContent = `${origin} - ${origins.get(origin)}`;
                originList.appendChild(originOption);
            });

            const updateDestinationRoutes = () => {
                const origin = originSelect.value.trim().toUpperCase();
                const previousDestination = destinationSelect.value.trim().toUpperCase();
                const destinations = destinationsByOrigin.get(origin);

                destinationList.replaceChildren();



                if (!destinations) {
                    return;
                }

                destinations.forEach((fullName, iata) => {
                    const destinationOption = document.createElement("option");
                    destinationOption.value = iata;
                    destinationOption.textContent = `${iata} - ${fullName}`;
                    destinationList.appendChild(destinationOption);
                });

                if (!destinations.has(previousDestination)) {
                    destinationSelect.value = destinations.keys().next().value;
                }
            };

            originSelect.addEventListener("change", updateDestinationRoutes);
            originSelect.addEventListener("input", updateDestinationRoutes);

            originSelect.value = originSelect.value.trim().toUpperCase();
            updateDestinationRoutes();
        }
    } catch (error) {
        console.error("Error loading flight routes:", error);
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    await handleFlightRoutes();

    const dateInput = document.getElementById("date");
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
    dateInput.value = today;

    const form = document.querySelector(".route-form");
    console.log("Form element:", form);
    form.addEventListener("submit", event => {event.preventDefault()});
    form.addEventListener("submit", event => {
        event.preventDefault();
        const origin = document.getElementById("origin").value.trim().toUpperCase();
        const destination = document.getElementById("destination").value.trim().toUpperCase();
        const date = document.getElementById("date").value;
        console.log(`Form submitted with origin: ${origin}, destination: ${destination}, date: ${date}`);
        if (origin != "" && destination != "" && date != "") {
            window.location = `/flights?origin=${origin}&destination=${destination}&date=${date}`;
        } else {
            alert("Please fill in all fields.");
            return;
        }
    });
})