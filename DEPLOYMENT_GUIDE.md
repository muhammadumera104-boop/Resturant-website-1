# Deployment guide

Target: Vercel for the site, Neon for PostgreSQL. Optional: Vercel Blob for photo uploads and any SMTP provider for email. Check each provider's current free limits before relying on them.

**Status:** the Neon database exists and holds the schema, menu and owner account. The site has been live at https://thanda-garam-lahore.vercel.app since 2026-12-30. Public pages, photos, cart prices and the sign-in redirects were checked there. A test customer account, one cash-on-delivery order and its cancellation (payment voided, stock returned) were also checked there. Pickup orders, owner and staff sign-in, email and the photo upload button have not been tested on the live site. The photo store itself was tested directly: it takes a real photo and refuses a wrong type, a wrong path and a file over 8 MB.

## 1. Database

1. Create a Neon project and copy two connection strings: pooled and direct. End both with `?sslmode=verify-full`.
2. Put them in a local file that Git ignores, `.env.neon`, as `DATABASE_URL` (pooled) and `DIRECT_URL` (direct). Add `OWNER_EMAIL`, `OWNER_PASSWORD` (10+ characters) and `SEED_DEMO_USERS="0"`.
3. In Git Bash:

```bash
set -a; . ./.env.neon; set +a
npm run db:migrate && npm run db:seed
```

Never run `npm run db:demo` or `npm test` against this database.

## 2. Environment variables on Vercel

| Name | Needed | Value |
|---|---|---|
| `DATABASE_URL` | Yes | Pooled connection string |
| `DIRECT_URL` | No | Only for migrations from your computer |
| `APP_URL` | Yes | The final address, `https://…`, no slash at the end |
| `BLOB_READ_WRITE_TOKEN` | For uploads | Added by Vercel when a public Blob store is connected: `vercel blob create-store <name> --access public --region sin1 --environment production --yes` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | For email | From the email provider |

Do not put `OWNER_PASSWORD` on Vercel: only the seed reads it.

## 3. Deploy

1. Import the GitHub repository in Vercel, or run `vercel` in this folder. `vercel.json` sets the framework and the region (Singapore, next to the database).
2. GitHub is not connected to the Vercel project, so a push does not update the site. Run `vercel deploy --prod`, or connect the repository in the project's Git settings.
3. Add the variables, deploy, then set `APP_URL` to the real address and deploy again.

## 4. Check the live site

- Home, menu and a dish page open, with photos.
- Register a customer, place one pickup order, see it in `/admin/orders`, then cancel it.
- A customer who opens `/admin` is turned away.
- If email is on: the verification email arrives and its link opens the live address.
- If photo uploads are on: upload one photo in the menu editor.

## 5. Before real customers

- Sign in as the owner and change the password.
- In Settings, replace the placeholder phone, email and address, and check hours, tax, zones and fees.
- Unpublish the two sample reviews (Back office → Reviews, switch them to "Not published").

## Updating

Run `npm run db:migrate` with the live variables before deploying code that needs a new migration.

The menu cache does not know which database it came from. After switching or re-seeding a database, delete the generated folder `.next/cache` and build again; on Vercel, redeploy without the build cache.

A free Neon database sleeps when idle, so the first visit after a quiet time is slower.

## Going back

In Vercel, open Deployments, choose the last good one and promote it. Database migrations are not undone by this.
