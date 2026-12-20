
let allTips = [];
let bookmarksOnly = false;

const tipsContainer =
    document.getElementById("tipsContainer");

const tipsMessage =
    document.getElementById("tipsMessage");

const categoryFilter =
    document.getElementById("categoryFilter");

const searchTips =
    document.getElementById("searchTips");

const allTipsButton =
    document.getElementById("allTipsButton");

const bookmarksButton =
    document.getElementById("bookmarksButton");


// Retrieve safety tips
async function loadTips() {

    if (!localStorage.getItem("token")) {
        window.location.replace("login.html");
        return;
    }

    try {

        allTips = await apiRequest("/tips");

        filterTips();

    } catch (error) {

        tipsMessage.textContent = error.message;
        tipsMessage.className = "form-message error";

        tipsContainer.textContent =
            "Unable to load safety tips.";
    }
}


// Filter safety tips
function filterTips() {

    const category = categoryFilter.value;
    const search = searchTips.value.toLowerCase().trim();

    const filtered = allTips.filter(tip => {

        const matchesCategory =
            category === "All" ||
            tip.category === category;

        const matchesSearch =
            tip.title.toLowerCase().includes(search) ||
            tip.content.toLowerCase().includes(search);

        const matchesBookmark =
            !bookmarksOnly || tip.is_bookmarked;

        return matchesCategory &&
               matchesSearch &&
               matchesBookmark;
    });

    displayTips(filtered);
}


// Create safe text elements
function createTipElement(tag, className, content) {

    const element = document.createElement(tag);

    element.className = className;
    element.textContent = content;

    return element;
}


// Display safety tips
function displayTips(tips) {

    tipsContainer.replaceChildren();

    if (tips.length === 0) {

        tipsContainer.appendChild(
            createTipElement(
                "p",
                "empty-state",
                bookmarksOnly
                    ? "No matching bookmarked tips."
                    : "No matching safety tips found."
            )
        );

        return;
    }

    const categoryIcons = {
        "Power Outages": "⚡",
        "Electrical Safety": "🛡️",
        "Backup Power": "🔋",
        "Energy Saving": "💡"
    };

    tips.forEach(tip => {

        const card = document.createElement("article");
        card.className = "tip-card";

        card.appendChild(
            createTipElement(
                "div",
                "tip-icon",
                categoryIcons[tip.category] || "💡"
            )
        );

        card.appendChild(
            createTipElement(
                "span",
                "tip-category",
                tip.category
            )
        );

        card.appendChild(
            createTipElement(
                "h3",
                "tip-title",
                tip.title
            )
        );

        card.appendChild(
            createTipElement(
                "p",
                "tip-content",
                tip.content
            )
        );

        card.appendChild(
            createTipElement(
                "p",
                tip.is_official
                    ? "verified-text"
                    : "unverified-text",
                tip.is_official
                    ? "✓ Official Tip"
                    : "General Safety Advice"
            )
        );

        const button = document.createElement("button");

        button.className = tip.is_bookmarked
            ? "bookmark-btn saved"
            : "bookmark-btn";

        button.textContent = tip.is_bookmarked
            ? "✓ Remove Bookmark"
            : "🔖 Save Tip";

        button.addEventListener("click", () => {
            toggleBookmark(tip, button);
        });

        card.appendChild(button);

        tipsContainer.appendChild(card);
    });
}


// Save or remove a bookmark
async function toggleBookmark(tip, button) {

    button.disabled = true;

    try {

        const method = tip.is_bookmarked
            ? "DELETE"
            : "POST";

        const result = await apiRequest(
            `/tips/${tip.id}/bookmark`,
            method
        );

        tipsMessage.textContent = result.message;
        tipsMessage.className = "form-message success";

        await loadTips();

    } catch (error) {

        tipsMessage.textContent = error.message;
        tipsMessage.className = "form-message error";

    } finally {

        button.disabled = false;
    }
}


// All Tips tab
allTipsButton.addEventListener("click", () => {

    bookmarksOnly = false;

    allTipsButton.classList.add("active");
    bookmarksButton.classList.remove("active");

    tipsMessage.textContent = "";

    filterTips();
});


// My Bookmarks tab
bookmarksButton.addEventListener("click", () => {

    bookmarksOnly = true;

    bookmarksButton.classList.add("active");
    allTipsButton.classList.remove("active");

    tipsMessage.textContent = "";

    filterTips();
});


// Search and category filters
searchTips.addEventListener("input", filterTips);

categoryFilter.addEventListener("change", filterTips);

loadTips();
