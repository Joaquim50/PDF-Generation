# PDF Report Manager with Letterhead Printing

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express + SQLite
- PDF processing: pdf-lib

## Features delivered
- Login-first authentication flow with JWT
- Dashboard sidebar modules:
  - Settings
  - User Module
  - Letterhead Management
  - PDF Upload & Print
  - Preview & Download
- Admin user CRUD with role/status and active-user login enforcement
- Letterhead upload (PDF/image), list, default letterhead selection
- Report upload and merge with default/selected letterhead across all pages
- In-app PDF preview with page navigation and zoom
- Download final report as:
  - `final-report-{original-file-name}-{date}.pdf`
- File validation, loading states, and success/error messages

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env:
   ```bash
   copy server/.env.example server/.env
   ```
3. Run backend:
   ```bash
   npm run dev:server
   ```
4. Run frontend (new terminal):
   ```bash
   npm run dev:client
   ```

## Default admin login
- Email: `admin@example.com`
- Password: `admin123`

## Notes
- Uploaded files and output PDFs are stored in `server/uploads`.
- SQLite database is stored in `server/data/app.db`.
- In production, set a strong `JWT_SECRET` in `server/.env`.
