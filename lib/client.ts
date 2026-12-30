export type Sent<T> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string>; status: number };

/** One way to call our own API from the browser: never throws, always gives a message a person can read. */
export async function send<T = unknown>(url: string, body?: unknown, method = "POST"): Promise<Sent<T>> {
  try {
    const response = await fetch(url, {
      method,
      ...(body !== undefined && { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) return { ok: true, data };
    return { ok: false, error: data.error ?? "Something went wrong. Please try again.", fields: data.fields, status: response.status };
  } catch {
    return { ok: false, error: "No connection. Check your internet and try again.", status: 0 };
  }
}
