function handleDate() {
    const dateInput = document.getElementById("date");
    const today = new Date();
    dateInput.valueAsDate = today;
}

function handleRouteFormSubmit(event) {
    event.preventDefault();
    const origin = document.getElementById("origin").value;
    const destination = document.getElementById("destination").value;
    const date = document.getElementById("date").value;

    console.log(`Origin: ${origin}, Destination: ${destination}, Date: ${date}.`);
    window.location.href = `/flights?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&date=${encodeURIComponent(date)}`;
}

document.addEventListener("DOMContentLoaded", async event => {
    handleDate();

    const submitButton = document.querySelector(".route-form button[type='submit']");
    submitButton.addEventListener("click", event => {
        event.preventDefault();
        handleRouteFormSubmit(event)
    })
})