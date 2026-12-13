# Tech Stack & Tools

## Project Summary
This project is a **mobile-first web app** for Smblends. It is being built for a fast 14-day MVP with near-zero monthly cost, commercial-safe hosting, and a workflow where Codex does most of the coding while the user follows simple setup steps.

## Core Stack
- **Frontend framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI components:** shadcn/ui
- **Backend/data/auth:** Supabase
- **Database:** PostgreSQL via Supabase
- **Validation:** Zod
- **Client SMS notifications:** Twilio Programmable Messaging
- **Barber email notifications:** Resend
- **Deployment:** Cloudflare Workers with OpenNext
- **Repository host:** GitHub
- **Timezone:** `America/Vancouver`

## Why This Stack
- Fast enough for a 10–14 day MVP
- Cheap enough to stay near free
- Familiar to AI tools
- Easier than building a custom backend
- Supports both the client booking flow and the barber admin panel
- Good fit for a beginner-plus builder who wants AI assistance

## Cost Targets
- **Hosting/infrastructure:** $0/month target
- **Third-party services:** $0–5 CAD/month target for MVP
- **Total ongoing target:** near zero, excluding domain
- **Domain:** separate yearly cost, optional at first

## Deployment Notes
- Use **Cloudflare Workers with OpenNext** because the site has full-stack Next.js route handlers.
- Use the free `*.workers.dev` URL first if the client is not ready to buy a domain.
- Add a custom domain later when ready.

## Folder Layout
```text
smblends/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── book/
│   │   │   ├── page.tsx
│   │   │   └── confirmed/page.tsx
│   ├── admin/
│   │   ├── login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── availability/page.tsx
│   │   └── blocked-dates/page.tsx
│   └── api/
│       ├── bookings/route.ts
│       ├── availability/route.ts
│       ├── availability/week/route.ts
│       └── blocked-dates/route.ts
├── components/
│   ├── ui/
│   ├── booking/
│   ├── admin/
│   └── shared/
├── lib/
│   ├── supabase/
│   ├── validators/
│   ├── slots/
│   ├── notifications/
│   └── utils/
├── types/
├── public/
├── styles/
├── .env.local
├── README.md
└── package.json
```

## Recommended Packages
Install only when needed.

### Core packages
```bash
npm install @supabase/supabase-js zod resend date-fns date-fns-tz
```

### UI and utility packages
```bash
npx shadcn@latest init
```

### Optional but likely useful later
```bash
npm install @hookform/resolvers react-hook-form
```

## Initial Project Bootstrap
### Step 1 — create the app
```bash
npx create-next-app@latest smblends --typescript --tailwind --app
```

### Step 2 — enter the project
```bash
cd smblends
```

### Step 3 — initialize shadcn/ui
```bash
npx shadcn@latest init
```

### Step 4 — install core backend packages
```bash
npm install @supabase/supabase-js zod resend date-fns date-fns-tz
```

## Environment Variables
Keep secrets out of the client when possible.

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
BARBER_NOTIFICATION_EMAIL=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
```

If Supabase shows the older key name instead, `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also acceptable as a fallback.

Known production values from `agent_docs/clientInformation.md`:
- `BARBER_NOTIFICATION_EMAIL=sanchitmehta51@gmail.com`
- E-transfer display email: `sanchitmehta51@gmail.com`
- `TWILIO_PHONE_NUMBER=+12362421617`

## Manual Setup Rule for This Project
Whenever setup leaves the terminal and goes into a dashboard or website:
- tell the user exactly where to click
- use plain language
- keep steps short
- say what value to copy
- say where to paste it
- say what success looks like
- do not move on until the user confirms

## Database Schema Summary
### `availability`
- `id`
- `day_of_week`
- `start_time`
- `end_time`
- `slot_minutes`
- `is_active`
- `created_at`
- Real Smblends rows should use 60-minute slots.
- Legacy after-hours rows (`21:00:00` to `00:00:00`) still exist in Supabase but are ignored: the app caps public slots at 9 PM and hides rows starting at or after 9 PM from `/admin/availability`.

### `blocked_dates`
- `id`
- `date`
- `reason`
- `created_at`

### `special_availability`
- `id`
- `date`
- `start_time`
- `end_time`
- `slot_minutes`
- `label`
- `is_active`
- `created_at`
- Used for one-off date-specific schedule windows.
- If a date has any special availability rows, public booking uses active special rows for that date instead of the recurring weekly `availability` rows.
- Use `blocked_dates` instead when Sanchit is unavailable for the entire day.

### `bookings`
- `id`
- `booking_date`
- `time_slot`
- `client_name`
- `client_phone`
- `client_email` (should be nullable/optional for the public MVP)
- `service_type`
- `add_ons` or equivalent structured add-on storage
- `is_after_hours` (legacy; new online bookings always store `false`)
- `price_charged`
- `status`
- `notes`
- `cancel_token`
- `created_at`
- partial unique index on `(booking_date, time_slot)` where `status = 'confirmed'`
- unique index on `cancel_token` for private client cancellation links

Current schema note: migration `20260430090000_real_smblends_booking_rules.sql` makes `client_email` optional, adds `add_ons`, applies the real SMBLENDS service menu, and replaces placeholder availability with 60-minute rows. Migration `20260501170000_confirmed_booking_unique_slots.sql` changes double-booking protection to only block active `confirmed` bookings so cancelled/no-show history does not keep a slot closed. Migration `20260519090000_booking_cancel_tokens.sql` adds private cancellation tokens for client self-cancellation links. Migration `20260622090000_expand_weekly_availability.sql` expands regular hours to 9:00 AM-9:00 PM Monday-Saturday, keeps Sunday at 3:00 PM-9:00 PM, and leaves daily after-hours rows unchanged. Migration `20260717070000_split_beard_add_ons.sql` permits the separate Beard Fade and Beard Line-up values while retaining the old combined label for historical bookings. Migration `20260831190000_school_year_weekly_availability.sql` changes Monday-Friday standard hours to 4:00 PM-9:00 PM from 2026-09-09, keeps Saturday and Sunday unchanged, leaves after-hours unchanged, and preserves summer weekday hours on weekdays before 2026-09-09. Migration `20261004160000_add_goatee_add_on.sql` allows the Goatee add-on while keeping Beard Fade, Beard Line-up, the old combined beard label, and Design valid. Migration `20261213150000_winter_break_hours.sql` adds `Winter break hours` special_availability rows (11:00 AM-9:00 PM) for every non-Sunday from 2026-12-18 through 2027-01-02; it was applied to live Supabase through the REST API with the same rows, so it does not need to be run again.

## Suggested Supabase Modules
- `lib/supabase/client.ts` — browser-safe client
- `lib/supabase/server.ts` — server-side client
- `lib/validators/booking.ts` — booking schema
- `lib/slots/get-available-slots.ts` — slot logic
- `lib/slots/get-weekly-availability.ts` — consolidated Monday-Sunday slot-status calendar data
- `lib/notifications/send-booking-notifications.ts` — Twilio client texts and Resend barber emails
- `lib/notifications/send-sms.ts` — server-only Twilio REST transport

## Example: Slot utility shape
```ts
export type AvailableSlot = {
  value: string;           // e.g. "20:00:00"
  label: string;           // e.g. "8:00 PM"
};

export async function getAvailableSlots(date: string): Promise<AvailableSlot[]> {
  // 1. Read weekly availability for this weekday
  // 2. Stop if the date is blocked
  // 3. Read confirmed bookings for that date
  // 4. Generate 60-minute slots that end by 9 PM
  // 5. Remove already-booked slots
  return [];
}
```

## Example: Route handler shape
```ts
import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validators/booking";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = bookingSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid booking details." },
      { status: 400 }
    );
  }

  // Do database insert here.
  // Catch duplicate slot errors and return a friendly message.

  return NextResponse.json({ ok: true });
}
```

## Deployment Outline
### Cloudflare Workers
This app uses full-stack Next.js route handlers, so deploy it to Cloudflare Workers with OpenNext instead of a static Pages-only build.

1. Push code to GitHub.
2. Create or log into a Cloudflare account.
3. Add production environment variables with Wrangler secrets or the Cloudflare dashboard.
4. Run `npm run deploy` to build with OpenNext and deploy to Workers, or run `npx opennextjs-cloudflare build` then `npx wrangler deploy` if the OpenNext deploy wrapper cannot open its local callback listener.
5. Use the free `*.workers.dev` URL first: `https://booking.smblends.workers.dev`.
6. Add the custom domain later if needed.

Cloudflare deployment packages:
- `@opennextjs/cloudflare@1.15.0`
- `wrangler@4.59.2`

The adapter is pinned because the latest `@opennextjs/cloudflare` release requires a newer Next.js than this project currently uses.

Required production env vars:
```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
BARBER_NOTIFICATION_EMAIL=sanchitmehta51@gmail.com
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=+12362421617
```

Useful deployment commands:
```bash
npm run preview
npm run deploy
npm run upload
```

Deployment troubleshooting:
- `Failed to fetch auth token: 400` or "set a CLOUDFLARE_API_TOKEN" means the Wrangler login expired. The user runs `npx wrangler login` in their own terminal, then `npm run deploy`.
- `Failed to load SWC binary for darwin/arm64` or a workerd "platform-specific binary" error means a large native file was deleted from `node_modules` (this happened on 2026-11-07). Restore it from the npm tarball at the installed version, e.g. `npm pack @next/swc-darwin-arm64@<version>` or `npm pack @cloudflare/workerd-darwin-arm64@<version>`, extract it, and copy `next-swc.darwin-arm64.node` / `bin/workerd` back into the package folder. `npm install --no-save` alone did not restore the file.

## Tooling Behavior for Codex
- Read `AGENTS.md` first.
- Use this file for commands and package decisions.
- Do not invent extra architecture when the current stack already supports the feature.
