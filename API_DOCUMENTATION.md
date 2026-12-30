# API

JSON in, JSON out, same origin only. This API serves the site itself; it is not a public API for other apps.

## Rules for every endpoint

Checks run in this order: request came from this site → signed in → role → input. Sign-in is the `tg_session` cookie.

| Status | Meaning |
|---|---|
| 200 | Result, or `{ "ok": true }` |
| 401 / 403 | Not signed in / wrong role, or the request came from another site |
| 404 / 409 | Not found / conflicts with the current state, for example a changed price |
| 422 | `{ "error": "...", "fields": { "name": "..." } }` |
| 429 | Too many attempts |
| 500 | `{ "error": "..." }`, no internal detail |

## Public

| Endpoint | Body |
|---|---|
| `POST /api/auth/register` | name, email, phone, password |
| `POST /api/auth/login` | email, password |
| `POST /api/auth/logout` | none |
| `POST /api/auth/forgot` | email. Same answer whether or not the account exists |
| `POST /api/auth/reset` | token, password |
| `POST /api/auth/verify` | token |
| `POST /api/contact` | name, email, phone?, subject, message |
| `POST /api/quote` | type, items, code?, zoneId? → priced lines, discount, delivery, tax, total |

An item is `{ productId, variantId, optionIds[], quantity (1–50), note? }`. Browsers never send prices.

## Signed-in user

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/resend` | Send the verification email again |
| `PATCH /api/me` | Name and phone |
| `POST /api/me/password` | Change password, ends other sessions |
| `GET`, `POST /api/notifications` | List / mark as read |

## Customer

| Endpoint | Purpose |
|---|---|
| `POST /api/me/addresses`, `PUT`, `DELETE /api/me/addresses/:id` | Saved addresses |
| `POST /api/orders` | Place an order: idempotencyKey, type, items, code?, zoneId?, name, phone, addressLine?, instructions?, tableNo?, method (COD or COUNTER), expectedTotal |
| `POST /api/orders/:id/cancel` | Only while the order is NEW |
| `POST /api/orders/:id/feedback` | rating 1–5, comment |

## Rider

`POST /api/rider/deliveries/:id` with `{ action: "accept" | "pickup" | "deliver" }`, own deliveries only.

## Manager and owner

| Endpoint | Purpose |
|---|---|
| `GET /api/staff/customers` | Find a customer for the POS |
| `POST /api/staff/pos` | POS sale: COD, COUNTER or CASH, tendered, manual discount |
| `PATCH /api/staff/orders/:id` | `status`, `cancel` (reason), `assign` (riderId) or `pay` (tendered) |
| `POST /api/admin/:resource`, `PUT`, `PATCH`, `DELETE /api/admin/:resource/:id` | Create, edit, change one switch, remove |
| `POST /api/admin/reorder` | resource, ids in the new order |
| `POST /api/admin/movements` | Stock change; needs stock permission |
| `POST /api/admin/upload` | Ten-minute pass for one direct photo upload to Vercel Blob |
| `GET /api/admin/export?type=` | CSV; managers get orders and items, the owner gets all |

| Resource | Who |
|---|---|
| categories, products, modifier-groups, feedback, messages | Manager and owner |
| ingredients | Owner, or a manager with stock permission |
| discounts, zones, locations, expenses | Owner |

## Owner only

| Endpoint | Purpose |
|---|---|
| `PUT /api/admin/settings` | Brand, tax, switches, opening hours |
| `POST /api/admin/staff`, `PUT /api/admin/staff/:id` | Staff accounts, roles and permissions |

## Rate limits

| Action | Limit |
|---|---|
| Login | 30 per address and 10 per email in 15 minutes |
| Register | 10 an hour |
| Forgot password | 10 an hour, 4 per email |
| Orders | 12 an hour per customer |
| Contact form | 5 an hour |
| Quote | 240 in 10 minutes |

Exact field rules are in `lib/schemas.ts`.
