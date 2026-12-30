# Thanda Garam: plan

Restaurant and café ecosystem: customer site, ordering, owner and manager dashboards, POS, rider portal. One database, one order pipeline.

## Brand and design

- **Name:** Thanda Garam (ٹھنڈا گرم), from the question every Pakistani host asks: "Thanda lenge ya garam?"
- **Default avoided:** cream paper, serif, terracotta, centred headline with two buttons.
- **Signature:** one Thanda/Garam switch. It recolours the site and filters the menu by temperature.
- **Colours, from Lahori truck art:** **Garam** rani pink `#C4125A`, marigold `#FFB400`. **Thanda** peacock `#00655F`, mint `#B8F2DC`. **Neutral** ground `#F4F7EC`, ink `#14211C`.
- **Type:** Dela Gothic One (poster), Hanken Grotesk (everything read), Noto Nastaliq Urdu (the name).

## Decisions

| Topic | Choice | Reason |
|---|---|---|
| App | Next.js 16 App Router, one deployable | Vercel free tier, one codebase |
| Database | PostgreSQL through Prisma 7 | Relational orders, decimals, constraints |
| Local database | embedded-postgres | No Docker or Postgres on this machine |
| Login | Own sessions: scrypt, hashed tokens, httpOnly cookie | No paid service, server-side roles |
| Cart | Browser storage, always re-priced by the server | Browse without an account |
| Payment | Cash on delivery, pay at counter, POS cash | No online payment without a real provider |
| Email | SMTP through nodemailer, off when not configured | Works with any free provider |
| Photos | Real photos in `public/food`, Vercel Blob for new ones | Free, same account as the hosting, no extra key |

## Steps

1. [x] Accounts, tools and repository check
2. [x] Reel analysis: `docs/REFERENCE_ANALYSIS.md`
3. [x] Brand, design and this plan
4. [x] Database: `prisma/`, `lib/db.ts`
5. [x] Login, pricing, orders: `lib/`, `app/api/`
6. [x] Customer site: `app/(site)/`, `components/site/`
7. [x] Staff: `app/admin/`, `app/rider/`, `components/admin/`
8. [ ] Real photos and uploads: `scripts/`, `public/food/`
9. [x] Tests: `tests/`, then every screen in a browser
10. [x] Gap analysis, fixes, documents
11. [x] GitHub, Vercel, live check of the public pages, a new customer account, and one delivery order placed and cancelled (pickup and staff sign-in are still to be tried live)

12. [x] Turning thali in the hero and "Apni thali banao": `components/site/hero.tsx`, `thali.tsx`, `apni-thali.tsx`, `lib/thali.ts`. Pushed and live on 2026-12-30
13. [x] "Apni ice cream banao" with a curved picker wheel: `components/site/apni-ice-cream.tsx`, `ice-cream.tsx`, `lib/scoops.ts`, `public/ice/`. Live and checked
14. [ ] New colours, plus the remaining reel ideas: home sections, `/chai`, `/dastarkhwan`, `/reserve`, `/admin/bookings`. Built and checked locally. To go live: `db:migrate` on Neon, the new colours in its settings row, then deploy

## Waiting on the owner

- Owner sign-in on the live site, to try one photo upload.
- SMTP login for real emails.
- Real owner email, and the restaurant's real phone, address and email.

## Where it stopped (2026-12-30)

- Database: Neon, free plan, Singapore. Tables and menu are in; no demo orders or demo users. Links are in `.env.neon` (never committed).
- Step 8: photos are in; the Blob store `thanda-garam-photos` (free, Singapore) is connected and tested directly; the upload button still needs one try as the owner.
- Steps 9 and 10 are done: see `GAP_ANALYSIS.md`.
- After switching or re-seeding a database, build without the old `.next/cache`: the menu cache is not separated by database.
- Step 11: live at https://thanda-garam-lahore.vercel.app. A push does not update it: run `vercel deploy --prod`.
