# RoomIQ

RoomIQ is a mobile-first full-stack campus study-space booking app. A vanilla JavaScript browser UI calls a Node.js HTTP API. Accounts, sessions, and bookings are stored in SQLite. Its room inventory is sample data; it is not connected to AUI's authoritative room system.

## Run locally

Install Node.js 22.5 or newer. From the project folder, run `npm start` and open `http://localhost:3000`. Create an account, then make a booking. Keep the process running while using the app. Google Fonts and room photos are optional network assets; system font fallbacks are defined. QR camera check-in requires browser camera permission and compatible APIs.

## What is implemented

- Responsive browser interface for room exploration, preference-based suggestions, reservations, and profile views.
- Rule-based client-side room suggestions over the sample inventory.
- Account registration and sign-in with salted scrypt password hashes and bearer sessions.
- API endpoints: `GET /api/health`, `GET /api/rooms`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/bookings`, and `PUT /api/bookings`.
- Server-side booking validation, per-account data scoping, overlap rejection across accounts, and SQLite storage in `data/roomiq.sqlite`.
- Set `ROOMIQ_DATA_DIR` to choose the database directory. Browser local storage retains the session token and a booking cache; sessions expire after 14 days.

## Architecture

RoomIQ uses a client/server architecture. HTML/CSS and vanilla JavaScript render the app and perform rule-based room matching. The Node.js server serves the static frontend, handles account/session and booking API requests, validates reservations, and reads/writes SQLite. See `architecture.mmd`.

This pattern separates the interface from account and reservation rules while keeping deployment straightforward as one service. SQLite provides durable relational storage and transactions for a single service instance. The rooms and availability are sample data. Connecting to AUI's actual inventory requires an authorized data feed or API and campus policy validation. A production deployment also needs HTTPS and operational backups.

## AI integration

The UI presents AI-assisted discovery, but request interpretation and recommendations currently use deterministic client-side rules. No model API is called. A future model can suggest rooms while backend validation remains responsible for availability and booking rules.

## Usability testing

No completed usability study or results were supplied. Conduct and document task-based sessions with representative students before claiming completed usability testing.

## Deployment

This app needs a Node-capable host; GitHub Pages cannot run the API. Configure `npm start`, expose the assigned port, and attach persistent storage for `data/roomiq.sqlite` (or set `ROOMIQ_DATA_DIR`). Test account creation, sign-in, booking, and cross-account reservation conflicts after deployment. Keep the app and storage available during evaluation.

## Source provenance

`index.html` began as the supplied `RoomIQ_Final_Prototype_V5.html` and is now connected to the Node API. The supplied research materials are under `docs/research/`. The room inventory remains sample data pending an authorized AUI data connection.
