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

No demo account is included in the source code. Register a new account through the application.

- **User email:** Register or enter an account email
- **Password:** At least 8 characters

Accounts whose `role` is `admin` are redirected to the admin dashboard. Admin users must be assigned the `admin` role in the database.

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
6. Replace `API_URL` with the deployed backend URL and push the update.

## AI Accountability & Attribution Log

| AI tool | Tasks performed | Human verification or modifications |
|---|---|---|
| GitHub Copilot / Copilot SDK | Generated README structure and documented project setup, features, deployment, and API usage. | The project owner should verify repository URLs, deployment links, credentials, feature status, and installation steps against the deployed application. |

### Personal Reflection

I verified the relevant authentication, database, routing, and frontend API behavior before describing the project. Any demo account and deployment URL should only be added after they have been tested on the live application.
