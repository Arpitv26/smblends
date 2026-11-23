import { BookingAvailability } from "@/components/booking/BookingAvailability";

function getTodayInVancouver(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Vancouver",
    year: "numeric"
  }).formatToParts(new Date());

  const getPart = (type: "day" | "month" | "year"): string => {
    const value = parts.find((part) => part.type === type)?.value;

    if (!value) {
      throw new Error(`Missing ${type} while formatting Vancouver date.`);
    }

    return value;
  };

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
}

export default function BookingPage(): JSX.Element {
  const initialDate = getTodayInVancouver();

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="rounded-[2rem] border border-white/10 bg-black/25 p-6 shadow-2xl shadow-black/25 backdrop-blur sm:p-8">
          <p className="text-xs uppercase tracking-[0.38em] text-zinc-400">
            SMBLENDS Booking
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Choose your cut and lock in a time.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-300">
            Appointments are 1 hour.
          </p>
          <div className="mt-5 max-w-2xl rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm leading-6 text-zinc-300">
            <span className="font-medium text-white">
              Need a time after 9 PM?
            </span>{" "}
            Text Sanchit at{" "}
            <a
              className="font-medium text-white underline underline-offset-4 transition hover:text-zinc-300"
              href="sms:+17786817694"
            >
              778-681-7694
            </a>{" "}
            or DM{" "}
            <a
              className="font-medium text-white underline underline-offset-4 transition hover:text-zinc-300"
              href="https://www.instagram.com/smblends._/"
              rel="noreferrer"
              target="_blank"
            >
              @smblends._
            </a>
            .
          </div>
        </div>

        <BookingAvailability initialDate={initialDate} />
      </section>
    </main>
  );
}
