# Final submission steps

## Prepared locally

- Responsive RoomIQ frontend in `app.html`, local hero image in `assets/`, and Node.js API with SQLite storage.
- README and architecture diagram matching the supplied implementation.
- Project description PDF is pending; the team said it will prepare this file.
- Supplied research documents under `docs/research/`.
- Git repository with commit history.

## Before the team submits

1. Replace the contribution placeholders in the PDF with verified names and actual contributions. No contribution data was included in the supplied files.
2. Review the project description and testing section. No completed usability study or model API integration is documented. Room and reservation data is generated demonstration data, not AUI's official system.
3. Push the new local commits to the existing GitHub repository:

   ```powershell
   git push origin main
   ```

4. Deploy on a Node-capable host. Set `ROOMIQ_ADMIN_EMAIL`, configure `npm start`, the host port, and persistent storage for `data/roomiq-app.sqlite` (or set `ROOMIQ_DATA_DIR`). GitHub Pages cannot host this backend. Test account creation, room entry, booking, cancellation, and `/api/health` on the deployed app.
5. Confirm repository visibility/access and the deployment URL remain available throughout evaluation.
6. Fill the verified team contributions in the PDF, then submit the GitHub repository link, deployment link, and PDF. Only one team member needs to submit.

The source is prepared locally. Push the latest commits and deploy on a Node-capable host to create the required current repository state and public deployment link.
