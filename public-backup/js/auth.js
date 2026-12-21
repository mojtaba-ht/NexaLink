// REDIRECT LOGGED-IN USERS TO HOME
if (localStorage.getItem("token")) {
    window.location.href = "index.html";
}

// LOGIN FUNCTIONALITY
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const loginData = {
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        };

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();

            console.log("Login response:", data);
            console.log("Response status:", response.status);   

            if (!response.ok) {
                alert(data.message || "Login failed.");
                return;
            }

            // SAVE TOKEN
            localStorage.setItem("token", data.token);

            // GO TO HOME PAGE
            window.location.href = "index.html";

        } catch (error) {
            console.error(error);
            alert("Could not connect to the server.");
        }
    });
}


// REGISTRATION FUNCTIONALITY
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const userData = {
            name: document.getElementById("registerName").value,
            email: document.getElementById("registerEmail").value,
            password: document.getElementById("registerPassword").value
        };

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Registration failed.");
                return;
            }

            alert("Account created successfully! Please log in.");

            // GO TO LOGIN PAGE
            window.location.href = "login.html";

        } catch (error) {
            console.error(error);
            alert("Could not connect to the server.");
        }
    });
}
