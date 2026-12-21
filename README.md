# GridWatch GH Frontend

## Project Overview

GridWatch GH is a community power-status application that helps users report outages, confirm local electricity status, view community updates, manage their profile, and access electrical safety and backup-power tips.

The frontend is a responsive static web application built with HTML, CSS, and JavaScript. It communicates with the GridWatch GH REST API using JWT authentication.

## Deployment Links

| Service | Platform | URL |
|---|---|---|
| Frontend | GitHub Pages | https://jopy55522.github.io/GridWatch-GHfrontend/ |
| Backend API | Render | https://gridwatch-ghbackend.onrender.com |

The frontend automatically uses the local API on localhost and the deployed Render API on GitHub Pages.

## Login Details

No permanent demo account is included in the source code or database.

- Register at the deployed frontend using a valid email and a password with at least 8 characters.
- Use the same credentials on the login page.
- Ordinary accounts are redirected to the community dashboard.
- Accounts with the `admin` database role are redirected to the admin dashboard.

When a demo account is created for assessment, document its credentials here before submission.

## Feature Checklist

- [x] Registration and login with JWT authentication
- [x] Role-based user and admin navigation
- [x] Recency filtering for the last 24 hours and 7 days
- [x] Community outage and electricity-status reports
- [x] Report confirmation by community users
- [x] Dashboard with current community updates
- [x] User profile viewing and editing
- [x] Electrical safety, backup-power, and energy-saving tips
- [x] Tip bookmarking
- [x] Admin statistics and user management
- [x] Admin report verification and deletion
- [x] Admin safety-tip creation and deletion
- [x] Admin safety-tip editing
- [x] Active outage-area metrics
- [x] Responsive user interface

## Installation Instructions

### Prerequisites

- A modern browser
- A running copy of the GridWatch GH backend

### Run Locally

1. Clone the frontend repository:

   ```bash
   git clone https://github.com/Jopy55522/GridWatch-GHfrontend.git
   cd GridWatch-GHfrontend
   ```

2. On localhost, `js/api.js` automatically uses the local API:

   ```javascript
   // Automatically selected by hostname
   ```

3. Start a static server from the frontend directory:

   ```bash
   python -m http.server 5500
   ```

4. Open `http://localhost:5500` in a browser.

5. Use the registration page to create an account, then log in.

## GitHub Pages Deployment

1. Open the repository on GitHub.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder.
5. Save and wait for GitHub Pages to publish the site.
6. The frontend automatically uses the local API on localhost and the Render API on GitHub Pages.

## AI Accountability & Attribution Log

| AI tool | Tasks performed | Human verification or modifications |
|---|---|---|
| GitHub Copilot / Copilot SDK | Generated and updated README structure, project documentation, API routing, CORS configuration, filtering, admin editing, and mock-test cleanup endpoints. | I reviewed and tested the live routes, database connection, authentication, profile updates, report submission, tip bookmarks, role restrictions, and cleanup behavior. |

### Personal Reflection

I resolved a deployment issue caused by the frontend pointing directly to localhost instead of selecting the deployed Render API on GitHub Pages. I also investigated a live JWT login failure and corrected JWT secret consistency between token creation and authentication middleware. I verified the live application flow and removed disposable mock accounts and reports afterward.
