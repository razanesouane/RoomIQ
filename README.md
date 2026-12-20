# RoomIQ

RoomIQ is a mobile-first prototype for helping AUI students find and reserve suitable campus study spaces. This repository currently contains a static, browser-side prototype; it is not connected to a production booking service or backend.

## Run locally

Open `index.html` in a modern browser. Google Fonts requires internet access; system fonts are used as fallback. Bookings are saved in that browser's local storage and are not shared with other users or devices. The QR check-in demo requires browser camera permission and compatible browser APIs.

## What is implemented

- A responsive phone-sized interface for account entry, room exploration, preference-based room suggestions, reservations, and profile/preferences views.
- In-page JavaScript applies rules to match a request to sample rooms and availability.
- Reservation state is stored in browser local storage (`roomiq-bookings-v3`). Sample rooms and schedules are embedded in the page.

## Architecture

The current implementation is a single-page client-side application: HTML provides screen structure, CSS provides styling, and vanilla JavaScript manages navigation, sample data, matching, and booking state. Browser local storage persists reservations. There is no server, API, database, authentication provider, or external AI model integration in this prototype. See `architecture.mmd`.

This simple client-side pattern fits a low-cost interactive prototype because it runs as a static file and makes the user journey easy to demonstrate. It cannot provide authoritative shared availability, secure identity, cross-device synchronization, or reliable production booking; those require a backend and integration with AUI room systems.

## AI integration

The UI presents an AI-assisted discovery experience. In this version, request interpretation and recommendations are deterministic rules in client-side JavaScript. No model API is called. Describe this accurately in evaluation; a future implementation could place a model-backed recommendation service behind a backend API and keep booking validation in the authoritative reservation service.

## Usability testing

No formal usability study or test results were provided with the prototype. The submission description identifies a proposed task-based evaluation; replace it with observed sessions, participant count, findings, and changes before claiming completed testing.

## Project description

See `RoomIQ_Project_Description.pdf` for the two-page project description. Confirm team member names/contributions and add the actual repository and deployment URLs before submitting.

## Deployment

This static page can be hosted on GitHub Pages or another static host. Deployment is not configured in this local package. Once the repository is pushed, enable GitHub Pages for the main branch root (Settings → Pages → Deploy from a branch → `main` → `/ (root)`). The resulting URL will typically be `https://<owner>.github.io/<repository>/`. Test it in a signed-out/private browser and retain access through the evaluation period.

## Source provenance

`index.html` is the supplied `RoomIQ_Final_Prototype_V5.html`, renamed as the site entry point. See `docs/` for the supplied research materials. The prototype source file was provided as a standalone HTML file; no backend source was included.
