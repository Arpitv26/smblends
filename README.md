# SMBLENDS Booking Website

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3fcf8e?style=for-the-badge&logo=supabase&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)

SMBLENDS Booking Website is a mobile-first booking app for SMBLENDS, a barber business in Burnaby, BC. It replaces Instagram DM scheduling with a self-serve booking flow for clients and a simple admin dashboard for the barber.

Live site: [https://smblends.ca](https://smblends.ca)

## What It Does

- Lets clients choose an appointment from a responsive Monday-Sunday calendar, then select a service and add-ons.
- Shows open one-hour slots, labels taken times as Booked, and leaves hours outside that day's schedule off the calendar.
- Generates real availability from Supabase weekly schedule rows, special dates, blocked dates, and confirmed bookings.
- Ends online booking at 9:00 PM; clients text or DM Sanchit for later times.
- Calculates prices on the server, including add-ons.
- Prevents double-booking with both server-side slot checks and a database unique index.
- Saves bookings in Supabase with status history.
- Sends client booking/cancellation texts through Twilio and barber alerts through Resend.
- Gives clients a private cancellation link in their confirmation text.
- Gives the barber an authenticated admin dashboard for upcoming bookings, no-shows, availability, and blocked dates.
- Texts the client when the barber cancels an appointment from the admin dashboard.
- Supports one-off special-date hours that override the normal weekly schedule for a single date.
- Keeps cancelled and no-show bookings stored for history while reopening cancelled slots.

## Core Booking Rules

- Timezone: `America/Vancouver`
- Slot length: 60 minutes
- Monday-Friday: 4:00 PM-9:00 PM
- Saturday: 9:00 AM-9:00 PM
- Sunday: 3:00 PM-9:00 PM
- Online booking ends at 9:00 PM (`ONLINE_BOOKING_END_MINUTES` in `lib/bookings/config.ts`); times after 9 PM are arranged by text/DM and are not bookable online
- Services:
  - Haircut: `$20`
  - Haircut & Beard: `$30`
- Active add-ons:
  - Goatee: `$5`
  - Beard Line-up: `$5`
  - Beard Fade: `$5`
- Disabled launch add-on:
  - Design: hidden in the UI and rejected by the API until the barber offers it
- Payment: in person by cash or e-transfer

## Tech Stack

- **Framework:** Next.js 14 App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI:** shadcn/ui conventions plus local components
- **Database/Auth:** Supabase
- **Validation:** Zod
- **Client SMS:** Twilio
- **Barber email:** Resend
- **Deployment:** Cloudflare Workers with OpenNext

## App Structure

```text
app/
  api/
    availability/                 Public single-day and weekly slot lookup
    bookings/                     Public booking creation
    bookings/cancel               Public private-link cancellation
    admin/                        Protected admin write routes
  admin/
    login/                        Barber login
    dashboard/                    Upcoming bookings
    no-shows/                     No-show history
    availability/                 Weekly availability editor
    special-dates/                One-off date-specific availability
    blocked-dates/                Full-day blocked dates manager
  book/                           Public booking flow
  book/confirmed/                 Booking confirmation page
  booking/cancel/[token]/         Private client cancellation page
  policy/                         Public policies page
components/
  admin/                          Admin dashboard components
  booking/                        Public booking components
  home/                           Landing page
  ui/                             Shared UI primitives
lib/
  admin/                          Admin data/actions
  bookings/                       Booking creation and pricing
  notifications/                  Twilio SMS and Resend email logic
  slots/                          Availability and slot generation
  supabase/                       Supabase clients and env helpers
  validators/                     Zod/date/time validation
supabase/
  migrations/                     Database schema and booking rules
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Supabase project
- Twilio account with an SMS-capable number
- Resend account
- Cloudflare account for deployment

### Install

```bash
npm install
```

### Environment Variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
BARBER_NOTIFICATION_EMAIL=
RESEND_FROM_EMAIL=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
```

Notes:

- `NEXT_PUBLIC_SUPABASE_ANON_KEY` can be used instead of `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` if your Supabase project uses the older key name.
- `SUPABASE_SERVICE_ROLE_KEY` must stay server-side only.
- `RESEND_FROM_EMAIL` is optional locally. Without a verified sending domain, Resend can use `SMBLENDS Bookings <onboarding@resend.dev>` for limited testing.
- Production barber notifications are intended to use `BARBER_NOTIFICATION_EMAIL=sanchitmehta51@gmail.com`.
- Twilio credentials must remain server-side. `TWILIO_PHONE_NUMBER` uses E.164 format, for example `+12362421617`.

### Database Setup

Apply the SQL migrations in `supabase/migrations` in chronological order:

```text
20260403063000_initial_schema.sql
20260430090000_real_smblends_booking_rules.sql
20260501170000_confirmed_booking_unique_slots.sql
20260513090000_special_availability.sql
20260519090000_booking_cancel_tokens.sql
20260622090000_expand_weekly_availability.sql
20260717070000_split_beard_add_ons.sql
20260831190000_school_year_weekly_availability.sql
20261004160000_add_goatee_add_on.sql
20261213150000_winter_break_hours.sql
```

The confirmed booking unique-slot migration creates a partial unique index for confirmed bookings only, so cancelled bookings do not keep slots blocked.
The special availability migration adds one-off date-specific schedule windows. When a date has special availability rows, those rows override the normal weekly schedule for that date.
The booking cancel token migration adds private per-booking cancellation tokens used by client cancellation links.
The expanded weekly availability migration changes regular hours to 9:00 AM-9:00 PM Monday-Saturday while preserving Sunday at 3:00 PM-9:00 PM and leaving daily 9:00 PM-midnight after-hours rows unchanged.
The school-year weekly availability migration changes Monday-Friday standard hours to 4:00 PM-9:00 PM from 2026-09-09, keeps Saturday at 9:00 AM-9:00 PM and Sunday at 3:00 PM-9:00 PM, leaves after-hours unchanged, and preserves summer weekday hours on weekdays before 2026-09-09.
The Goatee add-on migration allows new bookings to store `Goatee` while keeping Beard Fade, Beard Line-up, the old combined beard label, and Design valid for existing rows.
The winter break hours migration adds 11:00 AM-9:00 PM special availability for every non-Sunday from 2026-12-18 through 2027-01-02. Sundays keep the regular 3:00 PM-9:00 PM hours.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Useful Scripts

```bash
npm run dev        # Start local Next.js development server
npm run lint       # Run Next.js ESLint checks
npm run build      # Build the Next.js app
npm run preview    # Build and preview with OpenNext Cloudflare
npm run deploy     # Build and deploy to Cloudflare Workers
npm run upload     # Build and upload a Cloudflare Worker version
```

`npm test` is not configured yet. Current verification is done with lint, production build, manual booking checks, and live smoke tests.

## Deployment

This project uses Cloudflare Workers with OpenNext because it depends on full-stack Next.js route handlers.

Deployment config lives in:

- `wrangler.jsonc`
- `open-next.config.ts`
- `public/_headers`

Production deploy:

```bash
npm run deploy
```

Required Cloudflare Worker secrets:

```bash
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
BARBER_NOTIFICATION_EMAIL
RESEND_FROM_EMAIL
TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN
TWILIO_PHONE_NUMBER
```

## Current Status

The Phase 1 public booking flow and Phase 2 admin MVP are functionally complete. The live app supports a responsive weekly booking calendar, booking creation, blocked dates, special-date availability, admin login, upcoming bookings, admin cancellations with client SMS notification, no-shows, weekly availability edits, policy display, a one-time public policy popup, client self-cancellation, barber notification emails, and client booking/cancellation texts. Client email is optional and phone is required.

Remaining launch hardening:

- Add a real automated test suite beyond lint/build/manual smoke checks.

## Project Notes

- Keep the site mobile-first.
- Keep the visual direction black, white, and neutral zinc. Do not add gold or amber brand accents.
- Do not add payments, client accounts, multi-staff scheduling, or automated SMS reminders in the MVP.
- Keep booking rules out of React components; shared logic belongs in `lib/slots`, `lib/bookings`, and `lib/validators`.
- Do not commit `.env.local` or any production secrets.

## Author

Made by Arpit.

## License

All rights reserved.

This project was built for SMBLENDS and is not licensed for public redistribution, resale, or reuse without written permission from the author. You may view the source code for reference, but copying, modifying, publishing, or distributing this project as your own work is not permitted.
