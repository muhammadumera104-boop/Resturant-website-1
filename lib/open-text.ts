import { clock } from "./format";
import { openState } from "./hours";
import type { Settings } from "./settings";

const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function openText(s: Pick<Settings, "hours" | "timezone">) {
  const state = openState(s.hours, s.timezone);
  if (state.open) return `Open now, until ${clock(state.closesAt)}`;
  if (state.opensAt === null) return "Closed for now";
  const when = state.daysAhead === 0 ? "today" : state.daysAhead === 1 ? "tomorrow" : `on ${names[state.day]}`;
  return `Closed now. Opens ${when} at ${clock(state.opensAt)}`;
}
