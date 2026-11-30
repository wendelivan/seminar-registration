# Seminar Registration System with QR Check-in

A simple seminar registration system. Attendees register on a web form, receive a unique QR code by email, and get checked in on event day by scanning that QR code.

**Tech stack:** HTML/CSS/JS frontend · Google Apps Script backend · Google Sheets database

---

## Quick Setup

### 1. Create the Google Sheet

1. Go to [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet.
2. Name it anything (e.g. `Seminar Registrations`).
3. Click **Extensions → Apps Script** to open the script editor.

### 2. Set Up Apps Script

1. Delete any default code in the editor.
2. Copy-paste the entire contents of [`apps-script/Code.gs`](apps-script/Code.gs) into the editor.
3. Click **💾 Save**.
4. Click **Deploy → New deployment**.
5. Set the type to **Web app**.
6. Configure:
   - **Execute as:** Me
   - **Who has access:** Anyone
7. Click **Deploy** and **authorize** when prompted.
8. Copy the **Web app URL** (it looks like `https://script.google.com/macros/s/ABC.../exec`).

### 3. Connect the Frontend

1. Open `script.js` — replace the `WEB_APP_URL` value at the top with your web app URL.
2. Open `checkin.js` — do the same thing.

### 4. Run It

You can open the files directly in a browser:
- **`index.html`** → Registration form
- **`checkin.html`** → QR check-in scanner (needs camera access)

Or deploy via GitHub Pages (see below).

---

## GitHub Pages Deployment

1. Push this repo to a **public** GitHub repository.
2. Go to **Settings → Pages**.
3. Set source to **Deploy from a branch**, branch **main**, folder **/ (root)**.
4. Your site will be live at `https://<your-username>.github.io/seminar-registration/`.

---

## Project Structure

```
seminar-registration/
├── index.html          # Registration form
├── checkin.html         # QR scanner page
├── style.css            # Shared styles
├── script.js            # Form submission logic
├── checkin.js           # Scanner logic
├── apps-script/
│   └── Code.gs          # Backend (paste into Apps Script)
└── README.md            # This file
```

---

## How It Works

1. Attendee fills out the registration form.
2. Data is sent to the Apps Script web app, which saves a row in Google Sheets and generates a unique Ticket ID (`SEM-XXXXXX`).
3. A confirmation email is sent with the QR code embedded.
4. On event day, staff opens `checkin.html`, scans QR codes, and the status updates in the sheet automatically.

---

## Test Data

| Full Name       | Email                      | Organization         | Contact         |
|-----------------|----------------------------|----------------------|-----------------|
| Juan Dela Cruz  | juan.delacruz@example.com  | Manila IT Society    | 0917 123 4567   |
| Maria Santos    | maria.santos@example.com   | Bayanihan Tech Club  | 0918 234 5678   |
| Jose Reyes      | jose.reyes@example.com     | Luzon Dev Community  | 0919 345 6789   |
| Ana Garcia      | ana.garcia@example.com     | Pinoy Coders Org     | 0920 456 7890   |

