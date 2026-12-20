
// Registration form

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("message");
        const button = registerForm.querySelector("button");

        if (password !== confirmPassword) {

            message.textContent = "Passwords do not match";
            message.className = "form-message error";
            return;
        }

        button.disabled = true;
        button.textContent = "Creating account...";

        try {

            const result = await apiRequest(
                "/auth/register",
                "POST",
                { name, email, password }
            );

            message.textContent = result.message;
            message.className = "form-message success";

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            message.textContent = error.message;
            message.className = "form-message error";

            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}


// Login form

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("message");
        const button = loginForm.querySelector("button");

        button.disabled = true;
        button.textContent = "Logging in...";

        try {

            const result = await apiRequest(
                "/auth/login",
                "POST",
                { email, password }
            );

            localStorage.setItem("token", result.token);

            localStorage.setItem(
                "user",
                JSON.stringify(result.user)
            );

            message.textContent = "Login successful!";
            message.className = "form-message success";

            setTimeout(() => {

                if (result.user.role === "admin") {
                    window.location.href = "admin.html";
                } else {
                    window.location.href = "dashboard.html";
                }

            }, 1000);

        } catch (error) {

            message.textContent = error.message;
            message.className = "form-message error";

            button.disabled = false;
            button.textContent = "Login";
        }
    });
}


// Logout function

function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
}
