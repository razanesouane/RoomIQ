# Final submission steps

## Prepared locally

- Responsive RoomIQ frontend in `app.html`, local hero image in `assets/`, and Node.js API with SQLite storage.
- README and architecture diagram matching the supplied implementation.
- Project description PDF is pending; the team said it will prepare this file.
- Supplied research documents under `docs/research/`.
- Git repository with commit history.

## Before the team submits

1. Replace the contribution placeholders in the PDF with verified names and actual contributions. No contribution data was included in the supplied files.
2. Review the project description and testing section. The supplied files do not establish completed usability testing, a production backend, or a model API integration.
3. Create a GitHub repository under a team member's account or organization. Push this folder's Git history:

   ```powershell
   git remote add origin https://github.com/OWNER/REPOSITORY.git
   git push -u origin main
   ```

4. Deploy on a Node-capable host. Set `ROOMIQ_ADMIN_EMAIL`, configure `npm start`, the host port, and persistent storage for `data/roomiq-app.sqlite` (or set `ROOMIQ_DATA_DIR`). GitHub Pages cannot host this backend. Test account creation, room entry, booking, cancellation, and `/api/health` on the deployed app.
5. Confirm repository visibility/access and the deployment URL remain available throughout evaluation.
6. Fill the verified team contributions in the PDF, then submit the GitHub repository link, deployment link, and PDF. Only one team member needs to submit.

The local environment did not provide an authenticated GitHub CLI or remote/account details, so no remote repository or public deployment has been created.
