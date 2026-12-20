
const reportForm = document.getElementById("reportForm");
const reportMessage = document.getElementById("message");
const submitButton = reportForm.querySelector("button");

// Protect the reporting page
if (!localStorage.getItem("token")) {
    window.location.replace("login.html");
}

// Automatically fill the user's location
async function loadUserLocation() {

    try {

        const user = await apiRequest("/profile");

        const location = [
            user.neighborhood,
            user.city
        ].filter(Boolean).join(", ");

        const areaInput = document.getElementById("area");

        if (!areaInput.value) {
            areaInput.value = location;
        }

    } catch (error) {

        console.error(error.message);
    }
}

// Submit a power report
reportForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!localStorage.getItem("token")) {
        window.location.replace("login.html");
        return;
    }

    const data = {
        area: document.getElementById("area").value.trim(),
        status: document.getElementById("status").value,
        duration: document.getElementById("duration").value,
        notes: document.getElementById("notes").value.trim()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    reportMessage.textContent = "";

    try {

        const result = await apiRequest(
            "/reports",
            "POST",
            data
        );

        reportMessage.textContent = result.message;
        reportMessage.className = "form-message success";

        reportForm.reset();

        await loadUserLocation();

    } catch (error) {

        reportMessage.textContent = error.message;
        reportMessage.className = "form-message error";

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Submit Report";
    }
});

if (localStorage.getItem("token")) {
    loadUserLocation();
}
