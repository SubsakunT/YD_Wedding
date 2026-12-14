# Wedding Invitation Website — Phase 1

A colorful pastel, bilingual (Thai/English) wedding invitation website built with plain HTML, CSS and Vanilla JavaScript.

## Included
- Responsive one-page wedding invitation
- Thai / English language switch
- Editable couple, date, venue and bank details in `assets/js/config.js`
- Countdown timer
- Our Story, event details, schedule and photo gallery
- RSVP form UI (preview only; not connected to Google Sheets yet)
- Digital gift / bank transfer UI (QR and slip upload are placeholders)
- Scroll reveal animation and mobile navigation

## Run locally
Open `index.html` in a browser, or use VS Code Live Server.

## Customize
Edit `assets/js/config.js`:
- `brideName`, `groomName`
- `weddingDate` (ISO date with Thailand timezone, e.g. `2026-12-20T09:00:00+07:00`)
- `dateLabel`, `dateLong`, `timeLabel`
- `venueName`, `venueAddress`, `mapUrl`
- `rsvpDeadline`
- `bankName`, `accountName`, `accountNumber`

Replace the sample Unsplash image URLs in `index.html` with the couple's own photos before publishing.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Framework Preset: Other.
4. Build Command: leave empty.
5. Output Directory: `.` (project root).
6. Deploy.

## Phase 1 limitations
The RSVP form is a front-end preview and does not save data.
The QR code is a placeholder. The slip upload button is intentionally disabled.
Google Sheets and Google Drive integration will be implemented in later phases.
