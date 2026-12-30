# Architecture

One Next.js 16 application (App Router, React 19, TypeScript, Tailwind 4) over one PostgreSQL database through Prisma 7. The website, POS, dashboards and rider portal share the same products, pricing code and order code.

```
Browser ── pages (server components) ──┐
        └─ forms → /api/* (route())  ──┼─ lib/ (rules) ── Prisma ── PostgreSQL
                                       └─ after(): email (SMTP)
```

## Folders

| Path | Holds |
|---|---|
| `app/(site)/` | Customer pages |
| `app/admin/` | Manager and owner screens, including the POS |
| `app/rider/` | Rider portal |
| `app/api/` | Endpoints, thin: check, call `lib/`, answer |
| `components/` | Shared; `site/` and `admin/` for each side |
| `lib/` | Business rules: `pricing`, `orders`, `menu`, `auth`, `reports`, `settings`, `schemas`, `notify`, `email` |
| `prisma/` | Schema, migration, seed, demo data |
| `tests/` | Vitest tests |

## How an order works

1. The cart lives in the browser and stores only product, size, option and quantity ids. Browsing needs no account.
2. `/api/quote` prices it on the server. Prices sent by a browser are never used.
3. `/api/orders` needs a signed-in customer. It prices again inside the request and refuses with a clear message if the total differs from what the customer saw.
4. The order, its items, payment, discount use and stock movement are written in one transaction. An idempotency key makes a double tap return the same order.
5. Item names and prices are copied into the order, so later menu edits never change an old receipt.

Delivery: `NEW → CONFIRMED → PREPARING → READY → OUT_FOR_DELIVERY → COMPLETED`. Pickup and dine-in skip the delivery step and cannot be completed until paid. The rider moves a delivery through accept, pick up and deliver. Cancelling returns stock and voids or refunds the payment record.

## Roles

`OWNER`, `MANAGER`, `RIDER` for staff, and `CUSTOMER`. Every staff page calls `requirePage()` and every endpoint declares its roles in `route()`; hiding a button is never the protection. Riders can only read and change their own deliveries. A manager needs the owner's permission for stock.

## Login and security

- Passwords: scrypt with a salt. Sessions: random token in an httpOnly cookie, only its SHA-256 hash in the database. Changing a password ends other sessions.
- Email and reset links: single-use, expiring, stored hashed.
- Every write checks that the request came from this site, then sign-in, role and input (Zod).
- Rate limits are stored in the database, so they hold across server instances.
- Security headers and a content security policy are set in `next.config.ts`.
- Staff changes are written to the audit log.

## Caching and live updates

Menu and settings are cached for five minutes and cleared whenever staff save a change. Order pages and dashboards read the database every time.

Live screens refresh by polling: orders, tracking and dashboards every 10 to 20 seconds, the staff bell every 15. This is simple and works on serverless hosting. If hundreds of screens are open at once, move to server-sent events (`components/auto-refresh.tsx`).

## Outside services

| Service | Used for | Without it |
|---|---|---|
| PostgreSQL (Neon) | Everything | The site does not run |
| Vercel Blob | New photos uploaded by staff | Upload is off; the bundled photos still show |
| SMTP | Verification, reset and order emails | No email is sent; in-app notifications still work |

## Money and time

Money is `Decimal(10,2)`, never floating point. Reports and opening hours use Asia/Karachi. Closing times can pass midnight.
