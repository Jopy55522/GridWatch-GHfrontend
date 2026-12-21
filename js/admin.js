
let adminReports = [];

const adminMessage =
    document.getElementById("adminMessage");

const reportsContainer =
    document.getElementById("adminReportsContainer");

const tipsContainer =
    document.getElementById("adminTipsContainer");

const createTipForm =
    document.getElementById("createTipForm");


// Display feedback
function showMessage(message, type = "success") {

    adminMessage.textContent = message;
    adminMessage.className = `form-message ${type}`;
}


// Safely create HTML elements
function makeElement(tag, className, content) {

    const element = document.createElement(tag);

    element.className = className;
    element.textContent = content;

    return element;
}


// Check administrator access
async function initializeAdmin() {

    if (!localStorage.getItem("token")) {

        window.location.replace("login.html");
        return;
    }

    try {

        const user = await apiRequest("/profile");

        if (user.role !== "admin") {

            window.location.replace("dashboard.html");
            return;
        }

        document.getElementById("adminWelcome").textContent =
            `Welcome, ${user.name}!`;

        await loadAdminDashboard();

    } catch (error) {

        showMessage(error.message, "error");
    }
}


// Load dashboard data
async function loadAdminDashboard() {

    try {

        await Promise.all([
            loadStats(),
            loadUsers(),
            loadReports(),
            loadTips()
        ]);

    } catch (error) {

        showMessage(error.message, "error");
    }
}


// Platform statistics
async function loadStats() {

    const stats = await apiRequest("/admin/stats");

    document.getElementById("totalUsers").textContent =
        stats.total_users;

    document.getElementById("totalReports").textContent =
        stats.total_reports;

    document.getElementById("verifiedReports").textContent =
        stats.verified_reports;

    document.getElementById("unverifiedReports").textContent =
        stats.unverified_reports;

    document.getElementById("totalTips").textContent =
        stats.total_tips;

    document.getElementById("totalConfirmations").textContent =
        stats.total_confirmations;

    document.getElementById("activeOutageAreas").textContent =
        stats.active_outage_areas;
}


// Display registered users
async function loadUsers() {

    const users = await apiRequest("/admin/users");

    const table = document.getElementById("usersTable");

    table.replaceChildren();

    users.forEach(user => {

        const row = document.createElement("tr");

        const values = [
            user.id,
            user.name,
            user.email,
            user.city || "Not set",
            user.role,
            new Date(user.created_at).toLocaleDateString()
        ];

        values.forEach(value => {

            row.appendChild(
                makeElement("td", "", value)
            );
        });

        table.appendChild(row);
    });
}


// Retrieve reports
async function loadReports() {

    adminReports = await apiRequest("/admin/reports");

    filterAdminReports();
}


// Filter reports
function filterAdminReports() {

    const search = document
        .getElementById("adminReportSearch")
        .value.toLowerCase().trim();

    const filter = document
        .getElementById("adminReportFilter").value;

    const filtered = adminReports.filter(report => {

        const matchesSearch =
            report.area.toLowerCase().includes(search);

        const matchesFilter =
            filter === "All" ||
            (filter === "Verified" && report.verified) ||
            (filter === "Unverified" && !report.verified);

        return matchesSearch && matchesFilter;
    });

    displayAdminReports(filtered);
}


// Display report cards
function displayAdminReports(reports) {

    reportsContainer.replaceChildren();

    if (reports.length === 0) {

        reportsContainer.appendChild(
            makeElement("p", "empty-state", "No reports found.")
        );

        return;
    }

    reports.forEach(report => {

        const card = document.createElement("article");
        card.className = "community-card";

        card.appendChild(
            makeElement("h3", "", report.area)
        );

        card.appendChild(
            makeElement(
                "p",
                "report-detail",
                `Status: ${report.status}`
            )
        );

        card.appendChild(
            makeElement(
                "p",
                "report-detail",
                `Reported by: ${report.reporter_name}`
            )
        );

        card.appendChild(
            makeElement(
                "p",
                "report-detail",
                `Duration: ${report.duration || "Unknown"}`
            )
        );

        card.appendChild(
            makeElement(
                "p",
                "report-detail",
                new Date(report.created_at).toLocaleString()
            )
        );

        if (report.notes) {

            card.appendChild(
                makeElement("p", "report-notes", report.notes)
            );
        }

        card.appendChild(
            makeElement(
                "p",
                "confirmation-count",
                `${report.confirmation_count} confirmations`
            )
        );

        card.appendChild(
            makeElement(
                "p",
                report.verified
                    ? "verified-text"
                    : "unverified-text",
                report.verified
                    ? "✓ Verified"
                    : "Unverified"
            )
        );

        const verifyButton = makeElement(
            "button",
            "confirm-btn",
            report.verified
                ? "Already Verified"
                : "Verify Report"
        );

        verifyButton.disabled = report.verified;

        verifyButton.addEventListener("click", () => {
            verifyReport(report.id, verifyButton);
        });

        const deleteButton = makeElement(
            "button",
            "danger-btn",
            "Delete Report"
        );

        deleteButton.addEventListener("click", () => {
            deleteReport(report.id, deleteButton);
        });

        card.appendChild(verifyButton);
        card.appendChild(deleteButton);

        reportsContainer.appendChild(card);
    });
}


// Verify report
async function verifyReport(id, button) {

    button.disabled = true;

    try {

        const result = await apiRequest(
            `/admin/reports/${id}/verify`,
            "PUT"
        );

        showMessage(result.message);

        await Promise.all([loadReports(), loadStats()]);

    } catch (error) {

        showMessage(error.message, "error");
        button.disabled = false;
    }
}


// Delete report
async function deleteReport(id, button) {

    if (!window.confirm("Delete this report permanently?")) {
        return;
    }

    button.disabled = true;

    try {

        const result = await apiRequest(
            `/admin/reports/${id}`,
            "DELETE"
        );

        showMessage(result.message);

        await Promise.all([loadReports(), loadStats()]);

    } catch (error) {

        showMessage(error.message, "error");
        button.disabled = false;
    }
}


// Publish a safety tip
createTipForm.addEventListener("submit", async event => {

    event.preventDefault();

    const button = createTipForm.querySelector("button");

    button.disabled = true;

    const data = {
        title: document.getElementById("tipTitle").value.trim(),

        category: document.getElementById("tipCategory").value,

        content: document.getElementById("tipContent").value.trim(),

        is_official: document.getElementById("officialTip").checked
    };

    try {

        const result = await apiRequest(
            "/admin/tips",
            "POST",
            data
        );

        showMessage(result.message);

        createTipForm.reset();

        await Promise.all([loadTips(), loadStats()]);

    } catch (error) {

        showMessage(error.message, "error");

    } finally {

        button.disabled = false;
    }
});


// Display existing tips
async function loadTips() {

    const tips = await apiRequest("/tips");

    tipsContainer.replaceChildren();

    tips.forEach(tip => {

        const card = document.createElement("article");

        card.className = "tip-card";

        card.appendChild(
            makeElement("span", "tip-category", tip.category)
        );

        card.appendChild(
            makeElement("h3", "tip-title", tip.title)
        );

        card.appendChild(
            makeElement("p", "tip-content", tip.content)
        );

        card.appendChild(
            makeElement(
                "p",
                "report-detail",
                tip.is_official
                    ? "Official Tip"
                    : "General Safety Advice"
            )
        );

        const editButton = makeElement(
            "button",
            "confirm-btn",
            "Edit Tip"
        );

        editButton.addEventListener("click", () => {
            editTip(tip, editButton);
        });

        card.appendChild(editButton);

        const button = makeElement(
            "button",
            "danger-btn",
            "Delete Tip"
        );

        button.addEventListener("click", () => {
            deleteTip(tip.id, button);
        });

        card.appendChild(button);

        tipsContainer.appendChild(card);
    });
}


// Edit an existing safety tip
async function editTip(tip, button) {

    const title = window.prompt("Tip title", tip.title);
    if (title === null) return;

    const content = window.prompt("Safety advice", tip.content);
    if (content === null) return;

    if (!title.trim() || !content.trim()) {
        showMessage("Title and content are required.", "error");
        return;
    }

    button.disabled = true;

    try {

        const result = await apiRequest(
            `/admin/tips/${tip.id}`,
            "PUT",
            {
                title: title.trim(),
                content: content.trim(),
                category: tip.category,
                is_official: tip.is_official
            }
        );

        showMessage(result.message);
        await Promise.all([loadTips(), loadStats()]);

    } catch (error) {

        showMessage(error.message, "error");
        button.disabled = false;
    }
}


// Delete safety tip
async function deleteTip(id, button) {

    if (!window.confirm("Delete this safety tip permanently?")) {
        return;
    }

    button.disabled = true;

    try {

        const result = await apiRequest(
            `/admin/tips/${id}`,
            "DELETE"
        );

        showMessage(result.message);

        await Promise.all([loadTips(), loadStats()]);

    } catch (error) {

        showMessage(error.message, "error");
        button.disabled = false;
    }
}


// Event listeners
document.getElementById("adminReportSearch")
    .addEventListener("input", filterAdminReports);

document.getElementById("adminReportFilter")
    .addEventListener("change", filterAdminReports);

document.getElementById("refreshAdmin")
    .addEventListener("click", loadAdminDashboard);

initializeAdmin();
