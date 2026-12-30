# Gap analysis

Audited on 2026-12-30 against: the seven reference reels (`docs/REFERENCE_ANALYSIS.md`), the build brief, what a working restaurant expects, common e-commerce practice, security, accessibility and mobile use. After the fixes the audit was run again; the second pass found gap 7.

Severity: **High** blocks real use or risks money or data. **Medium** is noticed by customers or staff. **Low** is a convenience.

## Fixed

| # | Missing feature | Why it matters | Severity | Correction | Status |
|---|---|---|---|---|---|
| 1 | An unpaid pickup order could be handed over | Food leaves without payment | High | The server refuses to complete a pickup until payment is recorded | Fixed, tested in a browser |
| 2 | Known vulnerabilities in packages under the `prisma` command line tool | Four high-severity `npm audit` reports | High | `overrides` in `package.json`; `npm audit` now reports 0 | Fixed, checked |
| 3 | Menu cache survives a database change | The cart broke after switching databases | Medium | Clearing step written into `DEPLOYMENT_GUIDE.md` | Documented |
| 4 | "Order again" | Repeat orders are the most common restaurant order | Medium | Button on past orders; items are re-priced by the server | Fixed, tested in a browser |
| 5 | Sound for a new order | Staff are not always looking at the screen | Medium | Short chime in the back office when a new order arrives | Fixed, tested in a browser |
| 6 | Privacy page | The site stores names, phones and addresses | Medium | `/privacy` | Fixed, checked |
| 7 | Staff could not change their own password | The first password is set by someone else | High | `/change-password`, linked from the back office and the rider portal | Fixed, tested as manager and rider |

## Open

| # | Missing feature | Why it matters | Severity | Correction | Status |
|---|---|---|---|---|---|
| 8 | Real contact details | Phone, address and email are placeholders | High | Owner enters them in Back office → Settings | Waiting on the owner |
| 9 | Email delivery | Verification, reset and order emails are not sent without an SMTP login | High | Add the SMTP values from `.env.example` | Code ready, never tested with a real mailbox |
| 10 | Photo upload | New dish photos need storage | Medium | Connect a Vercel Blob store | Store connected and tested directly; the upload button is not yet tested on the live site |
| 11 | Online payment | Some customers do not carry cash | Medium | Needs a merchant account; the site offers cash and pay at counter only, and never pretends a payment succeeded | Deferred |
| 12 | Allergens per dish | Safety for allergic customers | Medium | Needs facts from the kitchen; the FAQ asks customers to phone | Deferred |
| 13 | Sample reviews | They are not from real customers | Medium | Labelled as samples; unpublish them before opening | Waiting on the owner |
| 14 | Deleting your own account | Expected for personal data | Low | The privacy page says to write in | Deferred |
| 15 | Scheduled orders | Party and office orders | Low | Needs time slots and kitchen capacity rules | Deferred |
| 16 | Automatic kitchen printing | Some kitchens work from paper | Low | Needs a specific printer; receipts print from the browser | Deferred |
| 17 | Push updates | Screens refresh every 10 to 20 seconds, not instantly | Low | Move to push if polling becomes a load problem | Accepted |

## Second pass

- 15 of 15 automated tests pass (`npm test`), and the type check is clean.
- Every public page was opened at 390 and 1440 px, and every customer, owner and rider page at 390 px: no errors, dead links or sideways scroll. The earlier build was also checked at 768 and 1440 px for every role.
- Browser flows passed on the earlier build: ordering, tracking, POS, rider delivery, paid pickup, permissions, menu editing. The password change was tested on the current one.
- Not tested: a real email, a real photo upload, load with many simultaneous customers, and a screen reader.
