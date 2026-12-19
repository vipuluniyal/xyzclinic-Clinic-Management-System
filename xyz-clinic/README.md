# xyz Clinic: website and staff portal

React (Vite) frontend, PHP 8.1+ API, MySQL 8 / MariaDB 10.5+ database.

**Public site:** doctors, services, rate list, online-consultation page (coming soon), appointment booking with
10-minute slots per doctor, contact and map. On screens 1024px and wider every section is its own page;
on phones and tablets it is one scrolling page.

**Staff portal (`/staff`):** login with roles.
- **Receptionist:** sees every doctor's appointments, adds walk-ins, changes statuses.
- **Doctor and admin:** sees only their own patients, edits rates, edits their own availability and leave days, reads the activity log.

Phase-1 scope: no online payment, no OTP, no telemedicine video, no medical records. New online bookings arrive as
`Pending`; reception confirms by phone or WhatsApp and sets `Confirmed`.

## Folder structure

```
xyz-clinic/
  database/schema.sql        tables + sample doctors, rates and timings
  database/seed_users.php    creates the demo staff accounts (run once)
  backend/config.php         DB settings (environment variables)
  backend/public/index.php   API entry point (+ .htaccess for Apache)
  backend/src/lib.php        DB, sessions, auth guards, slot logic
  backend/src/routes.php     all API routes
  frontend/                  React app (Vite)
    src/sections/            Hero, Doctors, Services, Rates, Online, Book, Contact
    src/staff/               Login, Appointments, RatesEditor, Availability, ActivityLog
    src/pages/PublicSite.jsx desktop pages vs mobile single page
    src/styles.css           colors and layout
    public/logo.png          clinic log
```

## Run it locally

You need PHP 8.1+ (with `pdo_mysql`), MySQL or MariaDB, and Node 18+.

1. **Database**
   ```
   mysql -u root -p < database/schema.sql
   ```
   If your MySQL user or password differs, set them before the next steps:
   `export DB_USER=... DB_PASS=...` (Windows: `set DB_USER=...`). Defaults are in `backend/config.php`.
2. **Demo staff accounts**
   ```
   php database/seed_users.php
   ```
3. **API** (keep this terminal open)
   ```
   php -S localhost:8000 -t backend/public backend/public/index.php
   ```
4. **Frontend** (second terminal)
   ```
   cd frontend
   cp .env.example .env      # optional: map URL, address, phone
   npm install
   npm run dev
   ```
   Open http://localhost:5173. Vite forwards `/api` to the PHP server, so cookies and sessions work.

Demo logins (change them before launch): `reception / recep@123`, `abhinav / doctor@123`, `ravi / doctor@123`, `kapil / doctor@123`.

## How the main rules work

- **10-minute slots:** generated from each doctor's `availability_windows`; leave days and past times today are removed.
- **No double booking:** the `appointments.slot_key` unique index rejects a second active booking for the same doctor, date and time, even if two patients click at the same instant. Cancelling frees the slot.
- **Authorization is on the server:** every staff route calls `need('doctor')` or `need('receptionist')` in `lib.php`; hiding buttons in React is only cosmetic. A doctor can only change their own availability and appointments.
- **Abuse limits:** 10 bookings per IP per hour, 3 upcoming bookings per phone number, 5 failed logins per user and IP per 15 minutes. Sessions end after 10 idle minutes. Passwords use `password_hash`.
- **CSRF:** writes need the `X-Requested-With: xyz` header and the session cookie is `HttpOnly` and `SameSite=Lax`.

## API summary

Public: `GET /api/doctors`, `/api/rates`, `/api/dates?doctor_id=`, `/api/slots?doctor_id=&date=`, `POST /api/appointments`
Session: `POST /api/login`, `POST /api/logout`, `GET /api/me`
Staff: `GET|POST /api/staff/appointments`, `PATCH /api/staff/appointments/{id}`, `PUT /api/staff/rates`,
`GET|PUT /api/staff/availability`, `POST /api/staff/leaves`, `DELETE /api/staff/leaves/{date}`, `GET /api/staff/log`

## Deploying (outline)

1. `cd frontend && npm run build` creates `frontend/dist`.
2. Serve `dist` as the website root and send `/api/*` to `backend/public/index.php` on the same domain (same domain keeps the session cookie simple). Apache example:
   ```
   DocumentRoot /var/www/xyz/frontend/dist
   Alias /api /var/www/xyz/backend/public
   <Directory /var/www/xyz/backend/public>
     AllowOverride All
     Require all granted
   </Directory>
   <Directory /var/www/xyz/frontend/dist>
     RewriteEngine On
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteRule ^ index.html [L]
   </Directory>
   ```
3. Use HTTPS (the session cookie becomes `Secure` automatically).
4. Set `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` as environment variables; use a MySQL user that only has rights on `xyz_clinic`.
5. Change every demo password, then replace sample doctors, timings, fees, address and phone.
6. Turn on daily database backups, store them off the server, and test a restore once a month.

## Not included yet (planned for later)

Online payment, SMS/WhatsApp confirmations and reminders, OTP verification, telemedicine video, Hindi language toggle, patient medical records, dxyz mode. Patient names and phone numbers are personal data: get advice on India's DPDP Act before going live.
