# SakoriHub

Job openings for **Assam & Northeast India** — mobile-first, animated, and deliberately minimal.
No login, no ads, no resume builder inside the site: just structured openings that always link back to the
official notification and portal, with quiet links to [CVDesk.in](https://cvdesk.in) and
[resize.pixara.in](https://resize.pixara.in).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint     # eslint (next/core-web-vitals + typescript)
```

Requires Node 20+ (built on Node 24).

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack)
- **Tailwind CSS v4** — design tokens live in `src/app/globals.css` (`@theme`)
- **Framer Motion** — `layoutId` pills, spring drawer/bottom sheet, staggered card reveals
- **Lucide React** — icons
- **next/font/google** — `Plus_Jakarta_Sans` (English) + `Noto_Sans_Bengali` (Assamese)

## Structure

```
data/jobs.json              # the only content source (5 sample openings + scraped ones)
src/types/job.ts            # Job interface (+ optional `source`) + deadline / sort helpers
src/lib/i18n.ts             # EN + AS UI strings, date/number formatting, field translations
src/lib/local-store.ts      # localStorage-backed store (bookmarks + language, cross-tab sync)
src/app/layout.tsx          # fonts, metadata, viewport
src/app/page.tsx            # client state: search, filters, bookmarks, language, drawer
src/app/globals.css         # theme tokens, hero grid/glow, small helpers
src/components/
  Navbar.tsx                # sticky glass bar, EN | অসমীয়া pill, WhatsApp channel CTA
  Hero.tsx                  # live count, headline, real-time search, snapshot strip
  FilterBar.tsx             # category pills (layoutId), qualification/district selects, saved toggle
  JobCard.tsx               # hover-lift card, initials badge, category accents, countdown badge, bookmark
  JobDrawer.tsx             # desktop slide-over / mobile bottom sheet + sticky action bar
  Footer.tsx                # disclaimer + toolkit links + trust-page links
  StaticPage.tsx            # shared shell + EN/AS content for /about, /contact, /privacy
src/lib/site.ts             # channel, contact, operator and ad-settings URLs in one place

# trust pages (AdSense-ready, EN + AS)
src/app/about/page.tsx      # what SakoriHub is, operator (Pixara Solutions), how listings are verified
src/app/contact/page.tsx    # submit a job / report an issue, WhatsApp channel, operator contact
src/app/privacy/page.tsx    # privacy policy, cookies/AdSense notice, disclaimer, removal contact

# backend — password-protected admin (Part 1 of the stack)
src/app/admin/page.tsx                 # server-gated: login form or dashboard
src/app/api/admin/login/route.ts       # POST password → httpOnly session cookie
src/app/api/admin/logout/route.ts      # POST → clear cookie
src/app/api/admin/jobs/route.ts        # GET list · POST create
src/app/api/admin/jobs/[id]/route.ts   # PUT update · DELETE remove
src/lib/admin-auth.ts                  # HMAC session tokens, password check, CSRF + throttle
src/lib/jobs-store.ts                  # fs (local) ⇄ GitHub Contents API (Vercel), retry on 409
src/lib/github-contents.ts             # GitHub Contents API client
src/lib/job-validation.ts              # server-side validation + slug/id generation
src/lib/api-error.ts                   # ApiError → JSON responses
src/components/admin/                  # AdminLogin, AdminDashboard, JobForm

# automation — scraper bot + schedule
scraper/scraper.py                     # fetch → filter → DeepSeek → dedupe → merge → validate → write
scraper/requirements.txt               # requests + beautifulsoup4
scraper/.env.example                   # DEEPSEEK_API_KEY etc.
.github/workflows/scrape-jobs.yml      # every 6 hours + manual dispatch, commits data/jobs.json
```

## Adding or editing an opening

Append an object to `data/jobs.json` using the exact schema in `src/types/job.ts`
(`id`, `title_en/as`, `organization`, `category`, `vacancies`, `location`, `qualification_level`,
`qualification_text_en/as`, `remuneration`, `age_limit`, `application_fee`, `start_date`, `last_date`,
`selection_process_en/as`, `summary_en/as`, `how_to_apply_en/as`, `official_apply_url`, `official_pdf_url`,
`posted_at`).

- `category` must be one of `Assam Govt`, `Private & Banking`, `Walk-in`, `Central / PSU`.
- Dates are plain `YYYY-MM-DD`; the countdown badge (emerald, amber at ≤ 5 days, red on the last day,
  muted once closed) is derived from `last_date` against the visitor's local date — nothing is hardcoded.
- Fields without an `_as` twin (organisation, district, qualification level, pay, age, fee) are translated
  through `asFieldMap` in `src/lib/i18n.ts`. Unknown values pass through in English, so new listings never break
  the Assamese view — add a line there when you add a new district/pay band.

Homepage listing rules:

- **Open feed by default** — All / Assam Govt / Central / PSU / Private & Banking / Walk-in only ever show
  openings whose `last_date` has not passed (pending-date entries count as open). Expired rows stay in
  `data/jobs.json` for SEO and reference and are browsed through the **Closed** pill, where cards carry a muted
  slate left rail and a “Closed” badge.
- **Live Snapshot** (Active Jobs · Total Vacancies · Closing This Week) and the search placeholder counts are
  computed from active openings only.
- **Pagination** — 12 cards per page (`PAGE_SIZE`), with a “Load More Openings (X more)” button; any filter or
  search change resets back to 12. Each card also has a one-tap WhatsApp share button that reuses
  `buildShareText()` from `src/lib/i18n.ts`.

## Admin panel (`/admin`)

`/admin` is password-gated by `ADMIN_PASSWORD`. Without a valid session cookie the page renders only the
password form — no job data ever reaches an unauthenticated browser.

- **Locally** edits are written straight to `data/jobs.json` (temp file + atomic rename).
- **On Vercel** the filesystem is read-only, so the same code commits through the GitHub Contents API
  (`GITHUB_TOKEN` + `GITHUB_REPO` + `GITHUB_BRANCH`). Each save becomes a commit, which triggers a fresh
  deployment; concurrent saves are handled with the blob `sha` (409 → re-read → retry once).
- Entries created or edited in the panel are tagged `"source": "manual"`. The scraper never edits, dedupes
  against, or prunes them — and editing an auto-scraped entry in `/admin` promotes it to manual.

Sessions are stateless: `admin.<expiry>.<hmac-sha256>` in an `httpOnly`, `SameSite=Lax` cookie (7 days,
`Secure` over https). The signing key is derived from `ADMIN_PASSWORD` (or `ADMIN_SESSION_SECRET`), so rotating
the password signs every session out. Mutating routes reject cross-site `Origin`s, and failed logins are
throttled (8 attempts / 10 minutes / IP, best effort per instance).

```bash
cp .env.local.example .env.local     # set ADMIN_PASSWORD (+ GITHUB_* for Vercel)
npm run dev                          # open http://localhost:3000/admin
```

API surface (all cookie-protected): `POST /api/admin/login`, `POST /api/admin/logout`,
`GET|POST /api/admin/jobs`, `PUT|DELETE /api/admin/jobs/:id`. Every write re-validates the whole job object
(`src/lib/job-validation.ts`); a failed validation writes nothing.

To exercise the production (GitHub) path locally:

```bash
FORCE_GITHUB_STORAGE=1 GITHUB_TOKEN=ghp_... GITHUB_REPO=you/sakorihub GITHUB_BRANCH=main npm run dev
```

The token needs **Contents: Read and write** on that repository (a fine-grained token is enough).

## Automated scraping

`scraper/scraper.py` reads the newest posts from **assamcareer.com**, **axomjob.in** and **jobassam.in**
(Blogger JSON feeds for the first two, WordPress REST for the third — each with a sitemap + article HTML
fallback), keeps only job notifications, and asks **DeepSeek** to fill the SakoriHub schema in English and
Assamese. When a feed carries only an excerpt (assamcareer does), the article page is fetched so the official
links are available.

```bash
python -m venv .venv                # then activate it (.venv\Scripts\activate on Windows)
pip install -r scraper/requirements.txt
cp scraper/.env.example scraper/.env        # add DEEPSEEK_API_KEY

python scraper/scraper.py                   # full run → writes data/jobs.json
python scraper/scraper.py --dry-run --no-llm  # fetch + heuristic preview, writes nothing
python scraper/scraper.py --validate-only   # schema check (also used by CI)
```

Flags: `--limit N` (posts per source), `--sites assamcareer.com,jobassam.in`, `--max-auto N` (0 = no cap, the
default), `--stale-days N` (0 = keep expired entries forever, the default), `--official-host oilindia.com`
(repeatable), `--allow-source-fallback`, `--verbose`.

Quality rules baked in:

- **Manual protection** — anything whose `source` is not `"auto"` is treated as manual and never changed
  (the five sample rows have no `source`, so they count as manual).
- **Dedupe** — identical normalised title, same closing date + organisation, or near-identical title + org.
  Titles whose numbers differ (`Grade III` vs `Grade IV`) stay separate; cross-site duplicates collapse to one.
- **Expired posts are kept forever** — a scrape never adds an already-closed post, but entries that close later
  stay in `data/jobs.json` for good (SEO + applicant reference) and move to the homepage **Closed** tab on their
  own. Pruning and capping are opt-in: `--stale-days N` drops auto entries closed more than N days ago,
  `--max-auto N` caps the auto set. Manual rows are never touched by either.
- **Missing last dates never drop a job** — when the article (and DeepSeek) give no usable last date the opening
  is still published: `last_date` becomes a placeholder window (today + 30 days) with `last_date_pending: true`.
  Cards then show a neutral “Date to be announced” badge instead of a countdown, and the drawer adds
  “Check official notification for exact last date.” / “সঠিক অন্তিম তাৰিখৰ বাবে চৰকাৰী জাননী চাওক।”. The pending
  marker is cleared automatically once a later scrape finds the confirmed date, and `/admin` exposes it as a
  “Last date not confirmed yet” checkbox.
- **Link policy** — `official_apply_url` / `official_pdf_url` are taken from the article's own outbound links:
  any organisation's portal (`.gov.in`, `.nic.in`, `.ac.in`, `.edu.in`, `.org`, `.org.in`, `.co.in`, `.in`,
  `.com`), direct `.pdf` files and Google Drive / Dropbox notification copies all count, so Banking, PSU,
  Private and Walk-in openings are no longer dropped. Links back to assamcareer.com / axomjob.in / jobassam.in,
  ad networks, shorteners and social homepages (facebook.com, t.me, …) are always rejected, and a URL DeepSeek
  returns must trace back to a host that appears in the article. The full candidate list with anchor text is
  sent to DeepSeek, and if neither the model nor the extractor finds a destination (offline walk-in,
  email-only, newspaper ad) the opening is still published with `https://sakorihub.com` as the placeholder —
  the drawer then shows “Link will be updated soon.” instead of a dead button
  (`--allow-source-fallback` swaps the placeholder for the source article URL).
- **Atomic, validated writes** — `data/jobs.json` is validated before writing and replaced via a temp file.

## Automation

`.github/workflows/scrape-jobs.yml` runs the scraper **every 6 hours** (`0 */6 * * *`) and on demand
(*Actions → Scrape job openings → Run workflow*, with optional `limit` and `dry_run` inputs). It installs the
requirements, validates the file before and after, commits `data/jobs.json` when it changed, and pushes —
which is what triggers the next Vercel deployment.

Add these to the repository:

| Kind | Name | Purpose |
| --- | --- | --- |
| Secret | `DEEPSEEK_API_KEY` | DeepSeek structuring (the job fails loudly when it is missing) |
| Variable | `DEEPSEEK_MODEL` | Optional, defaults to `deepseek-chat` |
| Variable | `DEEPSEEK_MAX_TOKENS` | Optional output budget, defaults to `4096` (Assamese prose needs the headroom; truncated JSON retries with +2048 up to 8192) |
| Variable | `SAKORIHUB_OFFICIAL_HOSTS` | Optional comma-separated extra official hosts (PSU/bank domains) |

The workflow declares `permissions: contents: write` and `concurrency: scrape-jobs`, so two scrapes never
overlap.

## Things to replace before going live

1. **Contact details in `src/lib/site.ts`** — the WhatsApp channel, `wa.me` contact number, `contact@sakorihub.com`
   and operator links are already filled in; update that one file if any of them change.
2. **`official_apply_url` / `official_pdf_url`** in `data/jobs.json` — the sample rows point at
   `example.gov.in` / `example.com` placeholders, not real notifications.
3. **Admin + automation credentials** — `ADMIN_PASSWORD` (Vercel env), and for in-production editing
   `GITHUB_TOKEN` + `GITHUB_REPO` + `GITHUB_BRANCH`; the `DEEPSEEK_API_KEY` repo secret for the scheduled job.
   Never commit real values: `.env`, `.env.*` and `scraper/.env` are gitignored (only the `*.example` files are
   tracked).
4. `metadataBase` / canonical URL in `src/app/layout.tsx` if the domain ever changes.

## Notes

- Animations are transform/opacity only, and `<MotionConfig reducedMotion="user">` honours the OS
  “reduce motion” setting.
- Bookmarks and the language choice persist in `localStorage` (`sakorihub:saved`, `sakorihub:lang`)
  through a small `useSyncExternalStore` store, so they survive reloads, sync across tabs, and fall back to
  in-memory values when storage is blocked (private mode). The server snapshot is always the default, so
  hydration never mismatches.
- Deadline text is re-evaluated on mount, window focus and tab visibility change, so a page left open
  overnight keeps honest countdowns.
- SakoriHub aggregates official openings and is not affiliated with any government department or employer.
