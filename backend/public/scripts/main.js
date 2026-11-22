function handleDate() {
    const dateInput = document.getElementById("date");
    if (!dateInput) {
        return;
    }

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

function switchToRegister() {
    console.log("Switching to register form");
    const loginForm = document.getElementById("login");
    const registerForm = document.getElementById("register");
    loginForm.style.display = "none";
    registerForm.style.display = "flex";
}

function switchToLogin() {
    const loginForm = document.getElementById("login");
    const registerForm = document.getElementById("register");
    loginForm.style.display = "flex";
    registerForm.style.display = "none";
}

async function handleRegister(event) {
    event.preventDefault();
    document.getElementById("logout").style.display = "none";

    const firstName = document.getElementById("register-firstname").value;
    const lastName = document.getElementById("register-lastname").value;
    const fullName = `${firstName} ${lastName}`;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    console.log(`Registering user: ${fullName}, Email: ${email}, Password: ${password}`);

    try {
        const response = await fetch("/api/users/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ firstName, lastName, email, password })
        });
        const data = await response.json();

        console.log(data);

        if (data.error) {
            alert("A user with this email already exists.");
        }
        else {
            localStorage.setItem("userId", data.data.user.id);
            localStorage.setItem("jwtToken", data.data.token);
            localStorage.setItem("userName", data.data.user.firstName + " " + data.data.user.lastName);
            const userNameElement = document.getElementById("user-name");
            userNameElement.textContent = localStorage.getItem("userName");
            switchToLogin();
        }

    } catch (error) {
        console.log(`Error registering user: ${error}`);
    }
}

async function handleLogin(event) {
    event.preventDefault();
    document.getElementById("logout").style.display = "none";

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const loginButton = document.querySelector("#login button[type='submit']");

    console.log(`Logging in user: Email: ${email}, Password: ${password}`);

    try {
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";
        const response = await fetch("/api/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        console.log(data);

        if (data.error) {
            alert("Invalid email or password.");
        }
        else {
            setTimeout(() => {
                loginButton.disabled = false;
                loginButton.textContent = "Login";
                localStorage.setItem("userId", data.id);
                localStorage.setItem("jwtToken", data.token);
                localStorage.setItem("userName", data.firstName + " " + data.lastName);
                const userNameElement = document.getElementById("user-name");
                userNameElement.textContent = localStorage.getItem("userName");
                document.getElementById("login").style.display = "none";
                document.getElementById("register").style.display = "none";
                document.getElementById("logout").style.display = "flex";
            }, 1000);
        }

    } catch (error) {
        console.log(`Error logging in user: ${error}`);
    }
}

function handleLogout(event) {
    event.preventDefault();
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("jwtToken");
    document.getElementById("logout").style.display = "none";
    document.getElementById("login").style.display = "flex";
    document.getElementById("register").style.display = "none";
}

document.addEventListener("DOMContentLoaded", async _ => {
    const registerForm = document.getElementById("register");
    registerForm.addEventListener("submit", handleRegister);

    const loginForm = document.getElementById("login");
    loginForm.addEventListener("submit", handleLogin);
    if (localStorage.getItem("userId") && localStorage.getItem("userName") && localStorage.getItem("jwtToken")) {
        const userNameElement = document.getElementById("user-name");
        userNameElement.textContent = localStorage.getItem("userName");
        document.getElementById("login").style.display = "none";
        document.getElementById("register").style.display = "none";
        document.getElementById("logout").style.display = "flex";
    }
    handleDate();

    const logoutForm = document.getElementById("logout");
    logoutForm.addEventListener("submit", handleLogout);

    const switchToRegisterButton = document.getElementById("switch-to-register");
    switchToRegisterButton.addEventListener("click", switchToRegister);

    const switchToLoginButton = document.getElementById("switch-to-login");
    switchToLoginButton.addEventListener("click", switchToLogin);

    const submitButton = document.querySelector(".route-form button[type='submit']");
    if (submitButton) {
        submitButton.addEventListener("click", event => {
            event.preventDefault();
            handleRouteFormSubmit(event)
        });
    }
})