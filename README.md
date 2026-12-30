# Thanda Garam (ٹھنڈا گرم)

Ordering website, till, manager and owner dashboards, and rider portal for a restaurant and café in Lahore. The name comes from the question every Pakistani host asks: *"Thanda lenge ya garam?"* The site has two counters, hot and cold, and one kitchen: switching the counter changes the page's colours and the order of the menu.

The brand is fictional. The phone number, email and address are placeholders until the owner changes them in Settings.

## What is in it

Live: https://thanda-garam-lahore.vercel.app

- **Customers:** menu with search and diet filter, dish customisation, cart, promo codes, delivery / pickup / dine-in, live order tracking, receipts, order again, saved addresses, feedback.
- **Manager:** live orders, POS, menu, sizes and add-ons, riders, customers, feedback, messages, today's report.
- **Owner:** all of that, plus revenue and profit reports, discounts, zones, locations, expenses, staff, settings and the audit log.
- **Rider:** phone-first screen with only the deliveries assigned to them.

Payment is cash on delivery, pay at the counter, or cash at the till. There is no online payment: it needs a real provider account, and the site does not pretend otherwise.

## Run it on your computer

You need Node.js 22.12 or newer (developed on Node 24). PostgreSQL is included for development.

1. `npm install`
2. Copy `.env.example` to `.env` and set `OWNER_PASSWORD` (10 or more characters). Set `SEED_DEMO_USERS="1"` if you want demo manager, rider and customer logins.
3. `npm run db:start` and leave that terminal open
4. In a second terminal: `npm run db:migrate`, then `npm run db:seed`
5. `npm run dev`, then open http://localhost:3000

Optional: `npm run db:demo` adds sample orders so the charts have something to show. Staff see a banner while they exist. Never run it on the live database.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Development server / production build / serve the build |
| `npm run db:start` | Local PostgreSQL on port 54329 |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Owner account, menu, zones, hours, codes (skips what exists) |
| `npm run db:demo` | Sample orders, development only |
| `npm test` | Pricing, order and redirect tests |
| `npm run typecheck` / `npm run lint` | Type check / lint |

The tests use a separate database, `thanda_test`, and delete its orders. Create its tables once, in PowerShell:

```powershell
$env:DATABASE_URL="postgresql://thanda:local-only@localhost:54329/thanda_test"; $env:DIRECT_URL=$env:DATABASE_URL; npm run db:migrate; Remove-Item Env:DATABASE_URL, Env:DIRECT_URL
```

## Documents

- [ARCHITECTURE.md](ARCHITECTURE.md): how the parts fit together
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md): tables, relations and constraints
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md): every endpoint
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md): hosting on Vercel and Neon
- [GAP_ANALYSIS.md](GAP_ANALYSIS.md): what was missing, what was fixed, what is still open
- [docs/REFERENCE_ANALYSIS.md](docs/REFERENCE_ANALYSIS.md): what was learned from the seven reference reels
- [PLAN.md](PLAN.md): progress

Food photos are real photographs under free licences; credits are on the site's `/credits` page.
