# ClinicCare

An **unfinished demo**, not a production-ready medical records system. Do not
use it with real patient information or expose it to the internet.

## Run the demo

Install Node.js 20.19+, 22.13+ or 24+, then run:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` and choose a role. No database or login is needed
for the demo. Sample data is held in browser memory and resets on refresh.
Changes, payments, stock issues and lab statuses are simulations; no messages,
payments or prescriptions are sent. The role selector is not a security control.

The standalone demo uses React, TypeScript, Vite and Tailwind CSS. It does not
include PostgreSQL, Prisma or Auth.js.

## Production build

```powershell
npm run build
npm run preview
```

The static website is generated in `dist`. Deploy the contents of that folder
to a static web server; `npm run preview` serves it locally on port 3000.
`dist` is generated and is not committed; the root `index.html` is the source.

## GitHub Pages

In the repository's **Settings > Pages**, set the source to **GitHub Actions**.
Push the source to `main` or run the **Deploy to GitHub Pages** workflow
manually. The workflow builds the app and deploys the generated files.

## Known gaps

- All data and workflows are simulated and are not persisted.
- Authentication, database storage, real payments, notifications, document
  storage and prescription PDFs are not implemented.
- Healthcare security, privacy, audit, retention and backup controls are not
  implemented.
