# Testing Strategy

## Testing Philosophy
For this MVP, verification matters more than fancy test coverage. After each meaningful change:
1. run the smallest useful automated check
2. run the relevant manual flow
3. confirm the real user outcome

Do not move on with broken behavior.

## Automated Checks
### Core commands
```bash
npm run lint
npm run build
npm run preview
npm test
```

If `npm test` is not set up yet, say so clearly and propose the smallest useful first tests.

## What to Test by Area
### 1. Project bootstrap
- app runs locally
- no TypeScript errors
- no lint errors
- shadcn/ui components render correctly

### 2. Booking page
- current and next Monday-Sunday weeks load and navigate correctly
- desktop/tablet shows seven day columns with time rows
- mobile shows a seven-day strip and one selected day's vertical slot list without horizontal overflow
- available slots stay selectable; booked slots say Booked and stay disabled; other closed times stay disabled
- selecting an available slot sets its date/time and unlocks the existing booking form
- blocked dates show unavailable cells for that day's real hours
- special-date windows replace recurring weekly hours for that date
- passed same-day slots are unavailable
- Monday-Friday hours before 4:00 PM are omitted, so weekday lists start at 4:00 PM
- Saturday appointments begin at 9:00 AM
- Sunday hours before 3:00 PM are omitted, so Sunday lists start at 3:00 PM
- Weekdays before 2026-09-09 still offer summer 9:00 AM-9:00 PM hours
- every day's last slot is 8:00 PM; no 9 PM, 10 PM, or 11 PM rows appear, even when a booking exists at those times
- the top of `/book` shows the "Need a time after 9 PM?" text/DM note with working `sms:` and Instagram links
- same-day booking is available when slots remain
- service selection shows Haircut and Haircut & Beard
- add-ons show Goatee, Beard Line-up, and Beard Fade separately at +$5 each
- selecting all three add-ons adds $15 total
- Design add-on is not visible and is rejected by the booking API while Sanchit does not offer it
- price preview matches service + add-ons
- form validation works
- submit button behavior is clear

### 3. Booking API
- weekly availability returns exactly seven days and never exposes client details
- the existing single-day availability endpoint remains compatible
- valid booking succeeds
- invalid payload fails with friendly message
- duplicate booking fails safely
- a stale selected slot refreshes to booked/unavailable after a `409`
- server calculates `price_charged`; it does not trust a client-submitted price
- `POST /api/bookings` for `21:00:00` or later returns `409` without creating a booking
- server returns useful JSON errors
- a date with special availability uses the special windows instead of weekly availability
- a date without special availability still uses weekly availability
- private cancellation links cancel only confirmed future appointments and reopen the slot
- invalid, already-used, or past-appointment cancellation links return friendly errors
- future anti-spam checks reject missing or invalid Cloudflare Turnstile tokens if Turnstile is added later
- future rate-limit checks reject excessive same-phone or same-client booking attempts if booking throttling is added later

### 4. Notifications
- client booking confirmation sends as two short SMS messages: appointment details, then private cancellation link
- barber notification email sends
- client email remains optional while client phone remains required
- client cancellation SMS and barber cancellation email send after a successful self-cancel
- admin cancellation sends the client a cancellation SMS
- booking still exists if SMS/email delivery fails after insert
- SMS messages remain GSM-7/short enough to avoid unnecessary segments
- failure is logged safely

### 5. Admin flow
- unauthenticated users cannot access admin pages
- barber can log in
- upcoming bookings load
- admin cancellation changes the booking status and sends the client a cancellation SMS
- admin cancellation still succeeds if the client SMS cannot be sent
- no-show action updates status
- availability editor saves correctly
- special-date availability can add, toggle, and remove one-off schedule windows
- adding special hours to a date that already has them lists the existing hours; with Replace checked only the new window remains, unchecked keeps both (split day)
- the special dates list shows only today and future dates
- blocked dates save correctly

### 6. Deployment
- site loads on production URL
- booking flow works on live deployment
- env vars are configured correctly
- admin login works in production
- `npm run deploy` completes with OpenNext/Cloudflare Workers

## Manual Test Checklist
### Real-device tests
- iPhone Safari
- one common Android browser
- desktop Chrome

### Real booking tests before launch
- complete 5 real test bookings
- test the last bookable slot of the day (8:00 PM)
- test both base services
- test each add-on
- test price calculation for a standard slot
- test one blocked date
- test one duplicate booking attempt
- test one admin login session
- test one client cancellation link from the confirmation text
- test one no-show update
- test one weekly hours change
- test one blocked date add/remove action

## Suggested Future Automated Coverage
These are good next additions after the MVP starts working:
- unit tests for slot generation
- API tests for booking route
- smoke test for admin auth
- end-to-end booking test
- anti-spam tests for Turnstile verification and phone-based booking limits if those features are added

## Pre-Commit Hooks
When hooks are added, they should at minimum run:
```bash
npm run lint
npm run build
```

Add tests too once the test suite is stable.

## Verification Loop
For every feature:
1. explain the plan
2. implement the smallest working version
3. run checks
4. show results
5. fix problems immediately
6. update `AGENTS.md` / `project_brief.md` if process or status changed

## Manual Setup Testing Rule
When the user finishes a manual setup task, verify it right away.

Examples:
- after Supabase setup, confirm env vars exist and a simple query works
- after Resend setup, send a real test email
- after Cloudflare setup, confirm the deployment URL opens
