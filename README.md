# RoomIQ

RoomIQ is a mobile-first full-stack demonstration prototype for helping AUI students find and reserve suitable campus study spaces. A vanilla JavaScript browser UI calls a Node.js HTTP API. The API persists booking records to a JSON file.

## Run locally

Install Node.js 18 or newer, then run `npm start` and open `http://localhost:3000`. Keep the process running while using the app. Google Fonts and room photos require internet access; system font fallbacks are available. The QR camera feature requires browser camera permission and compatible browser APIs.

## What is implemented

- A responsive phone-sized interface for account entry, room exploration, preference-based room suggestions, reservations, and profile/preferences views.
- In-page JavaScript applies rules to match a request to sample rooms and availability.
- Node API endpoints: `GET /api/health`, `GET /api/rooms`, `GET /api/bookings`, and `PUT /api/bookings`.
- The backend validates booking records and overlapping active reservations, then stores shared records in `data/bookings.json`. Set `ROOMIQ_DATA_DIR` to choose another data directory.
- Browser local storage is a fallback cache. The app does not yet implement real authentication or per-user authorization.

## Architecture

The implementation uses a small client/server architecture. HTML/CSS and vanilla JavaScript render the UI and perform request matching. A Node.js HTTP server serves the static app and exposes a JSON API. The API validates booking writes and persists records to a JSON file. See `architecture.mmd`.

This small client/server pattern separates interaction from shared booking state while keeping the prototype easy to run and deploy as one service. The JSON-file store suits a demonstration, but is not appropriate for concurrent production traffic or durable multi-instance hosting. Production use needs a database, secure authentication/authorization, and integration with authoritative AUI room systems.

## AI integration

The UI presents an AI-assisted discovery experience. In this version, request interpretation and recommendations are deterministic rules in client-side JavaScript. No model API is called. Describe this accurately in evaluation; a future implementation could place a model-backed recommendation service behind a backend API and keep booking validation in the authoritative reservation service.

## Usability testing

No formal usability study or test results were provided with the prototype. The submission description identifies a proposed task-based evaluation; replace it with observed sessions, participant count, findings, and changes before claiming completed testing.

## Project description

See `RoomIQ_Project_Description.pdf` for the two-page project description. Confirm team member names/contributions and add the actual repository and deployment URLs before submitting.

## Deployment

This full-stack app needs a Node-capable host (for example, Render, Railway, or a VPS); GitHub Pages alone cannot run the API. Configure the host to run `npm start`, expose its assigned port, and attach persistent storage for `data/bookings.json` (or set `ROOMIQ_DATA_DIR`). After pushing, connect the repository in the host dashboard and deploy the `main` branch. Test `/api/health`, create/read a booking, and open the app in a private browser. Keep the deployment and persistent data available through evaluation.

## Source provenance

`index.html` is the supplied `RoomIQ_Final_Prototype_V5.html`, renamed as the site entry point. See `docs/` for the supplied research materials. The prototype source file was provided as a standalone HTML file; no backend source was included.
