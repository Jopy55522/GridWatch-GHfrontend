
const profileForm = document.getElementById("profileForm");
const profileMessage = document.getElementById("message");
const saveButton = profileForm.querySelector("button");

// Load profile information
async function loadProfile() {

    if (!localStorage.getItem("token")) {
        window.location.replace("login.html");
        return;
    }

    try {

        const user = await apiRequest("/profile");

        document.getElementById("name").value =
            user.name || "";

        document.getElementById("email").value =
            user.email || "";

        document.getElementById("city").value =
            user.city || "";

        document.getElementById("neighborhood").value =
            user.neighborhood || "";

        document.getElementById("backup_setup").value =
            user.backup_setup || "None";

        saveButton.disabled = false;

    } catch (error) {

        profileMessage.textContent = error.message;
        profileMessage.className = "form-message error";
    }
}


// Save profile changes
profileForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const data = {
        name: document.getElementById("name").value.trim(),
        city: document.getElementById("city").value.trim(),
        neighborhood: document.getElementById("neighborhood").value.trim(),
        backup_setup: document.getElementById("backup_setup").value
    };

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        const result = await apiRequest(
            "/profile",
            "PUT",
            data
        );

        localStorage.setItem(
            "user",
            JSON.stringify(result.user)
        );

        profileMessage.textContent = result.message;
        profileMessage.className = "form-message success";

    } catch (error) {

        profileMessage.textContent = error.message;
        profileMessage.className = "form-message error";

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
});

loadProfile();
