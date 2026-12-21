
let allReports = [];
let currentUser = null;

const reportsContainer =
    document.getElementById("reportsContainer");

const dashboardMessage =
    document.getElementById("dashboardMessage");

const searchArea =
    document.getElementById("searchArea");

const statusFilter =
    document.getElementById("statusFilter");

const reportFilter =
    document.getElementById("reportFilter");


// Initialize dashboard
async function initializeDashboard() {

    if (!localStorage.getItem("token")) {
        window.location.replace("login.html");
        return;
    }

    try {

        currentUser = await apiRequest("/profile");

        document.getElementById("welcomeMessage").textContent =
            `Welcome, ${currentUser.name}!`;

        const location = [
            currentUser.neighborhood,
            currentUser.city
        ].filter(Boolean).join(", ");

        document.getElementById("userLocation").textContent =
            location ? `📍 ${location}` : "Location not set";

        updateAreaSummary();

        if (currentUser.role === "admin") {
            document.getElementById("adminLink").hidden = false;
        }

        await loadReports();

    } catch (error) {

        dashboardMessage.textContent = error.message;
        dashboardMessage.className = "form-message error";
    }
}


// Retrieve community reports
async function loadReports() {

    try {

        allReports = await apiRequest("/reports");

        updateStatistics();
        updateAreaSummary();
        filterReports();

    } catch (error) {

        dashboardMessage.textContent = error.message;
        dashboardMessage.className = "form-message error";

        reportsContainer.textContent =
            "Unable to load community reports.";
    }
}


// Update dashboard statistics
function updateStatistics() {

    document.getElementById("powerOnCount").textContent =
        allReports.filter(r => r.status === "Power On").length;

    document.getElementById("outageCount").textContent =
        allReports.filter(r => r.status === "Outage").length;

    document.getElementById("lowVoltageCount").textContent =
        allReports.filter(r => r.status === "Low Voltage").length;

    document.getElementById("verifiedCount").textContent =
        allReports.filter(r => r.verified).length;
}


function updateAreaSummary() {

    const areaSummary =
        document.getElementById("areaSummary");

    if (!currentUser.neighborhood && !currentUser.city) {
        areaSummary.textContent =
            "Set your location to see a focused area summary.";
        return;
    }

    const areaParts = [
        currentUser.neighborhood,
        currentUser.city
    ].filter(Boolean).map(part => part.toLowerCase());

    const recentAreaReports = allReports.filter(report => {
        const reportArea = report.area.toLowerCase();
        return areaParts.some(part => reportArea.includes(part));
    });

    const outageCount = recentAreaReports
        .filter(report => report.status === "Outage").length;

    const verifiedCount = recentAreaReports
        .filter(report => report.verified).length;

    areaSummary.textContent =
        `Your area summary: ${recentAreaReports.length} recent report(s), ` +
        `${outageCount} outage(s), ${verifiedCount} verified.`;
}


// Filter reports
function filterReports() {

    const search = searchArea.value.toLowerCase().trim();
    const status = statusFilter.value;
    const type = reportFilter.value;

    const filtered = allReports.filter(report => {

        const matchesArea =
            report.area.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || report.status === status;

        let matchesType = true;

        if (type === "Verified") {
            matchesType = report.verified;
        }

        if (type === "Mine") {
            matchesType =
                Number(report.user_id) === Number(currentUser.id);
        }

        if (type === "Recent24h") {
            matchesType =
                Date.now() - new Date(report.created_at).getTime()
                <= 24 * 60 * 60 * 1000;
        }

        if (type === "Recent7d") {
            matchesType =
                Date.now() - new Date(report.created_at).getTime()
                <= 7 * 24 * 60 * 60 * 1000;
        }

        return matchesArea && matchesStatus && matchesType;
    });

    displayReports(filtered);
}


// Safely create text elements
function createTextElement(tag, className, content) {

    const element = document.createElement(tag);

    element.className = className;
    element.textContent = content;

    return element;
}


// Display community reports
function displayReports(reports) {

    reportsContainer.replaceChildren();

    if (reports.length === 0) {

        reportsContainer.appendChild(
            createTextElement(
                "p",
                "empty-state",
                "No power reports found."
            )
        );

        return;
    }

    reports.forEach(report => {

        const card = document.createElement("article");
        card.className = "community-card";

        let statusClass = "status-yellow";
        let statusText = report.status;

        if (report.status === "Power On") {
            statusClass = "status-green";
        }

        if (report.status === "Outage") {
            statusClass = "status-red";
            statusText = "Power Outage";
        }

        const header = document.createElement("div");
        header.className = "community-card-header";

        header.appendChild(
            createTextElement("h3", "", report.area)
        );

        header.appendChild(
            createTextElement(
                "span",
                `power-status ${statusClass}`,
                statusText
            )
        );

        card.appendChild(header);

        card.appendChild(
            createTextElement(
                "p",
                "report-detail",
                `Duration: ${report.duration || "Unknown"}`
            )
        );

        card.appendChild(
            createTextElement(
                "p",
                "report-detail",
                `Reported by: ${report.reporter_name}`
            )
        );

        card.appendChild(
            createTextElement(
                "p",
                "report-detail",
                new Date(report.created_at).toLocaleString()
            )
        );

        if (report.notes) {

            card.appendChild(
                createTextElement(
                    "p",
                    "report-notes",
                    report.notes
                )
            );
        }

        card.appendChild(
            createTextElement(
                "p",
                "confirmation-count",
                `👥 ${report.confirmation_count || 0} confirmations`
            )
        );

        card.appendChild(
            createTextElement(
                "p",
                report.verified ? "verified-text" : "unverified-text",
                report.verified
                    ? "✓ Verified Report"
                    : "Not Yet Verified"
            )
        );

        const button = document.createElement("button");
        button.className = "confirm-btn";

        const isOwnReport =
            Number(report.user_id) === Number(currentUser.id);

        if (isOwnReport) {

            button.textContent = "Your Report";
            button.disabled = true;

        } else if (report.has_confirmed) {

            button.textContent = "✓ Already Confirmed";
            button.disabled = true;

        } else {

            button.textContent = "Confirm Report";

            button.addEventListener("click", () => {
                confirmReport(report.id, button);
            });
        }

        card.appendChild(button);

        reportsContainer.appendChild(card);
    });
}


// Confirm a community report
async function confirmReport(reportId, button) {

    button.disabled = true;
    button.textContent = "Confirming...";

    try {

        const result = await apiRequest(
            `/reports/${reportId}/confirm`,
            "POST",
            {}
        );

        dashboardMessage.textContent = result.message;
        dashboardMessage.className = "form-message success";

        await loadReports();

    } catch (error) {

        dashboardMessage.textContent = error.message;
        dashboardMessage.className = "form-message error";

        button.disabled = false;
        button.textContent = "Confirm Report";
    }
}


// Filter events
searchArea.addEventListener("input", filterReports);

statusFilter.addEventListener("change", filterReports);

reportFilter.addEventListener("change", filterReports);

document.getElementById("refreshButton")
    .addEventListener("click", async () => {

        dashboardMessage.textContent = "";

        await loadReports();
    });

initializeDashboard();
