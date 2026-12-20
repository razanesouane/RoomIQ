# Final submission steps

## Prepared locally

- Complete provided prototype as `index.html`, with a Node.js API in `server.js` and shared demo booking storage in `data/bookings.json`.
- README and architecture diagram matching the supplied implementation.
- Two-page project description PDF.
- Supplied research documents under `docs/research/`.
- Initial Git commit, ready for a remote.

## Before the team submits

1. Replace the contribution placeholders in the PDF with verified names and actual contributions. No contribution data was included in the supplied files.
2. Review the project description and testing section. The supplied files do not establish completed usability testing, a production backend, or a model API integration.
3. Create a GitHub repository under a team member's account or organization. Push this folder's Git history:

   ```powershell
   git remote add origin https://github.com/OWNER/REPOSITORY.git
   git push -u origin main
   ```

4. Deploy on a Node-capable host. Configure `npm start`, the host port, and a persistent volume for `data/bookings.json` (or set `ROOMIQ_DATA_DIR`). GitHub Pages cannot host this backend. Test `/api/health`, then create and read a booking from the deployed app.
5. Confirm repository visibility/access and the deployment URL remain available throughout evaluation.
6. Fill the verified team contributions in the PDF, then submit the GitHub repository link, deployment link, and PDF. Only one team member needs to submit.

The local environment did not provide an authenticated GitHub CLI or remote/account details, so no remote repository or public deployment has been created.
