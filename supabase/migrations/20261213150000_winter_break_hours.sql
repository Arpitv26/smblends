-- Winter break hours: 11:00 AM-9:00 PM from Friday 2026-12-18 through
-- Saturday 2027-01-02, including Saturdays.
-- Sundays (2026-12-20, 2026-12-27, 2027-01-03) are skipped so they keep the
-- regular Sunday 3:00 PM-9:00 PM weekly hours.
-- Weekly availability rows and existing bookings are not modified.
-- Dates that already have special_availability rows are left untouched.

insert into public.special_availability
  (date, start_time, end_time, slot_minutes, label, is_active)
select
  dates.the_date::date,
  time '11:00:00',
  time '21:00:00',
  60,
  'Winter break hours',
  true
from generate_series(
  date '2026-12-18',
  date '2027-01-02',
  interval '1 day'
) as dates(the_date)
where extract(dow from dates.the_date) <> 0
  and not exists (
    select 1
    from public.special_availability existing
    where existing.date = dates.the_date::date
  );
