# RoomIQ

RoomIQ is a polished, responsive campus study-space reservation application with a photographic study-space hero background. Students create accounts, browse 12 generated demo rooms, and reserve spaces for a date and time. Administrators can add and remove rooms and view reservations. Accounts, inventory, sessions, and bookings are stored in SQLite.

## Run locally

Requires Node.js 22.5 or newer. In PowerShell from the project folder, run `npm.cmd start`; on macOS/Linux run `npm start`. Then open `http://localhost:3000` (or the port configured in `PORT`).

To enable the first administrator account, set `ROOMIQ_ADMIN_EMAIL` to that person's email before starting the server. In PowerShell:

```powershell
$env:ROOMIQ_ADMIN_EMAIL="admin@example.edu"
npm.cmd start
```

On macOS/Linux:

```bash
ROOMIQ_ADMIN_EMAIL="admin@example.edu" npm start
```

Register using that same email. Only that configured email receives administrator access. The database is preloaded with generated demo rooms so booking can be tried immediately. The admin can add or remove room records. Student accounts can create dated bookings and cancel their own upcoming bookings.

## Features

- Account creation and sign-in with scrypt password hashing and expiring bearer sessions.
- Admin-managed room inventory with building, floor, capacity, type, quiet level, and features.
- Dated reservations with duration and group size validation.
- Backend overlap checks prevent two users from reserving the same room at the same time.
- User-scoped booking list and cancellation; admin reservation overview.
- SQLite database at `data/roomiq-app.sqlite`. Set `ROOMIQ_DATA_DIR` to use a persistent data directory.

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
- `GET /api/me`
- `GET /api/rooms` (signed in)
- `POST /api/rooms` and `DELETE /api/rooms/:id` (administrator only)
- `GET /api/bookings`, `POST /api/bookings`, `POST /api/bookings/:id/cancel`
- `GET /api/admin/bookings` (administrator only)
- `GET /api/health`

## Architecture and limitations

The browser frontend in `app.html` is served by the Node.js backend. It uses the local hero image at `assets/study-space.jpg` and calls JSON API routes for authentication, room inventory, and bookings. The API applies permissions and booking conflict checks and stores records in SQLite. See `architecture.mmd`.

This is a functioning standalone reservation application with generated demo room inventory. It is not connected to AUI's official room inventory, schedules, authentication, or booking system. Demo reservations are not official campus bookings. Connecting to AUI requires authorized access to its system or data feed. The built-in login is RoomIQ account login, not AUI single sign-on. The recommendation feature is rule based, not a model API.

For public deployment, use a Node-capable host, set `ROOMIQ_ADMIN_EMAIL`, and attach persistent storage for the SQLite database. Use HTTPS and maintain backups. GitHub Pages alone cannot run this backend.

## Usability testing

Document real participant sessions, tasks, observations, and changes before reporting usability testing as completed. No validated study results are included here.
