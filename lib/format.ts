/** Takes a plain number or a database Decimal. */
export const money = (value: number | { toNumber(): number }, currency = "PKR") => {
  const amount = typeof value === "number" ? value : value.toNumber();
  const digits = Number.isInteger(amount) ? 0 : 2;
  const text = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const symbol = currency === "PKR" ? "Rs" : currency;
  return `${amount < 0 ? "-" : ""}${symbol} ${text}`;
};

export const clock = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  const hour = Math.floor(m / 60);
  return `${hour % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
};

export const dateTime = (value: Date | string, timeZone = "Asia/Karachi") =>
  new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone });
export const timeOnly = (value: Date | string, timeZone = "Asia/Karachi") =>
  new Date(value).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone });
export const dateOnly = (value: Date | string, timeZone = "Asia/Karachi") =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });

export const statusLabel: Record<string, string> = {
  NEW: "Received", CONFIRMED: "Confirmed", PREPARING: "Cooking", READY: "Ready", OUT_FOR_DELIVERY: "On the way", COMPLETED: "Completed", CANCELLED: "Cancelled",
};
export const typeLabel: Record<string, string> = { DELIVERY: "Delivery", PICKUP: "Pickup", DINE_IN: "Dine-in" };
export const paymentLabel: Record<string, string> = { COD: "Cash on delivery", COUNTER: "Pay at counter", CASH: "Cash" };
