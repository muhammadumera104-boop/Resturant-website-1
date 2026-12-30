export type Hours = { day: number; closed: boolean; opensAt: number; closesAt: number }[];

/** Weekday and minutes after midnight in the restaurant's timezone, whatever the server's own clock zone is. */
export function localNow(timeZone: string, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]));
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function openState(hours: Hours, timeZone: string, now = new Date()) {
  const { day, minutes } = localNow(timeZone, now);
  const find = (d: number) => hours.find((h) => h.day === (d + 7) % 7 && !h.closed);
  // Closing time may be after midnight, so yesterday's shift can still be running.
  const yesterday = find(day - 1);
  if (yesterday && minutes + 1440 < yesterday.closesAt) return { open: true as const, closesAt: yesterday.closesAt };
  const today = find(day);
  if (today && minutes >= today.opensAt && minutes < today.closesAt) return { open: true as const, closesAt: today.closesAt };
  for (let ahead = 0; ahead < 8; ahead++) {
    const next = find(day + ahead);
    if (next && (ahead > 0 || minutes < next.opensAt)) return { open: false as const, opensAt: next.opensAt, daysAhead: ahead, day: next.day };
  }
  return { open: false as const, opensAt: null, daysAhead: 0, day: 0 };
}
