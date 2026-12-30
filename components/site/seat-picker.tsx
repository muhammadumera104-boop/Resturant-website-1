"use client";

import { useState } from "react";
import { ApiForm } from "@/components/api-form";
import { counterSeats, seatKey, sitting, type BookingDay } from "@/lib/booking";
import { clock } from "@/lib/format";

const dayName = (date: string, how: Intl.DateTimeFormatOptions) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { ...how, timeZone: "UTC" });
const chip = "min-h-11 rounded-md border-2 px-4 py-2 font-semibold transition-colors";
const on = "border-hot-accent bg-hot-accent text-on-hot-accent";
const off = "border-white/40 hover:border-white";

export function SeatPicker({ days, taken, name, phone, callUs }: { days: BookingDay[]; taken: string[]; name?: string; phone?: string; callUs: string }) {
  const [date, setDate] = useState(days[0]?.date);
  const [time, setTime] = useState(days[0]?.slots[0]);
  const [picked, setPicked] = useState<number[]>([]);
  const [sent, setSent] = useState("");
  // The page refreshes itself, so a day, time or seat picked earlier may be gone by now.
  const day = days.find((d) => d.date === date) ?? days[0];
  const call = <a className="font-bold underline" href={`tel:${callUs.replace(/[^\d+]/g, "")}`}>{callUs}</a>;
  if (!day) return <p className="wrap py-16 text-xl">No sittings can be booked right now. Call us on {call}.</p>;
  const minutes = time !== undefined && day.slots.includes(time) ? time : day.slots[0];
  const isTaken = (seat: number) => taken.includes(seatKey(day.date, minutes, seat));
  const seats = picked.filter((seat) => !isTaken(seat)).sort((a, b) => a - b);
  const when = `${dayName(day.date, { weekday: "long", day: "numeric", month: "long" })}, ${clock(minutes)} to ${clock(minutes + sitting)}`;

  if (sent) {
    return (
      <section className="wrap py-16" role="status">
        <div className="receipt max-w-xl p-8 text-ink">
          <h2 className="display text-3xl">Request sent</h2>
          <p className="mt-4 text-lg">{sent}</p>
          <hr className="my-5" />
          <p>The seats are held for you. We will call to confirm. If your plans change, call {call}.</p>
          <button type="button" className="btn btn-line mt-6" onClick={() => setSent("")}>Book another table</button>
        </div>
      </section>
    );
  }

  return (
    <div className="wrap grid items-start gap-12 py-12 lg:grid-cols-[1fr_24rem] lg:py-20">
      <div className="grid min-w-0 gap-10">
        <fieldset>
          <legend className="mb-4 text-2xl font-bold">Which day?</legend>
          <div className="flex flex-wrap gap-2">
            {days.map((d) => <button key={d.date} type="button" aria-pressed={d.date === day.date} className={`${chip} ${d.date === day.date ? on : off}`} onClick={() => setDate(d.date)}>{dayName(d.date, { weekday: "short", day: "numeric", month: "short" })}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-4 text-2xl font-bold">What time?</legend>
          <div className="flex flex-wrap gap-2">
            {day.slots.map((m) => {
              const free = counterSeats - taken.filter((t) => t.startsWith(`${day.date}/${m}/`)).length;
              return <button key={m} type="button" disabled={!free} aria-pressed={m === minutes} className={`${chip} ${m === minutes ? on : off} disabled:opacity-40`} onClick={() => setTime(m)}>{clock(m)}<span className="block text-sm font-normal">{free ? `${free} free` : "Full"}</span></button>;
            })}
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-4 text-2xl font-bold">Pick your seats</legend>
          <div className="counter">
            <p aria-hidden="true" className="counter-top display">The fire</p>
            <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-8">
              {Array.from({ length: counterSeats }, (_, i) => i + 1).map((seat) => {
                const mine = seats.includes(seat);
                return (
                  <button key={seat} type="button" disabled={isTaken(seat)} aria-pressed={mine} aria-label={`Seat ${seat}${isTaken(seat) ? ", taken" : ""}`} className="seat display"
                    onClick={() => setPicked(mine ? seats.filter((s) => s !== seat) : [...seats, seat])}>{seat}</button>
                );
              })}
            </div>
          </div>
          <p className="mt-4 text-white/80">Yellow seats are yours, crossed ones are taken. More than {counterSeats} people? Call {call}.</p>
        </fieldset>
      </div>
      <aside className="receipt p-6 text-ink lg:sticky lg:top-24">
        <h2 className="display text-2xl">Your evening</h2>
        <p className="mt-3 font-semibold">{when}</p>
        <p className="text-muted" aria-live="polite">{seats.length ? `${seats.length} ${seats.length === 1 ? "guest, seat" : "guests, seats"} ${seats.join(", ")}` : "No seat picked yet"}</p>
        <hr className="my-5" />
        <ApiForm url="/api/bookings" extra={{ date: day.date, minutes, seats }} submit="Ask for these seats"
          fields={[
            { name: "name", label: "Name", value: name, autoComplete: "name", maxLength: 80, required: true },
            { name: "phone", label: "Phone", type: "tel", value: phone, autoComplete: "tel", required: true, hint: "We call this number to confirm." },
            { name: "note", label: "Anything we should know?", type: "textarea", maxLength: 300 },
          ]}
          onDone={() => { setSent(`${when}. ${seats.length === 1 ? "Seat" : "Seats"} ${seats.join(", ")}.`); setPicked([]); }} />
      </aside>
    </div>
  );
}
