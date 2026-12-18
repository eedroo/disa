# Disa — website + backoffice

Website of the painter Disa (Portugal, @auntiegriselda), by Onda. Built from
`eedroo/portfolio-template` and customised with the Disa design system V1
(tokens, Cormorant Garamond + Jost, DISA wordmark "Galeria" in dark chocolate).

**Phase 1 (this version): the full public site with placeholders, for Disa to review the copy.**

- Home with the "Secret Garden" entrance (first visit of the session; skip button, Esc, scroll;
  reduced-motion version), Selected Works, artist introduction, Instagram, contact invitation.
- Works (collections + individual works, slow large/medium sequence), collection pages,
  work page (medium, dimensions, collection, Available / Unavailable, enquiry), About, Contact
  (single form: 5 enquiry types, artwork reference, privacy consent), Privacy Policy (draft).
- Paper veil between pages, reveal on scroll, `prefers-reduced-motion` respected.
- Copy: V1 from Drive `02_Copywriting`, editable in the backoffice (Texts).
- While no real work is published, a **placeholder catalogue** (10 generated paintings,
  2 collections) fills every page: `src/content/placeholder-catalogue.ts`. It disappears as
  soon as one work is published in the backoffice (switch: `items.placeholderCatalogue`).
- Photos (portrait, studio, process, Portugal, Instagram) are named image places
  (`src/config/slots.ts`), replaceable in Backoffice → Images.

Phase 2: backoffice wired with real photographs, Enquiries CRM (statuses, notes), email notifications.

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router) + React + TypeScript |
| Styling | Tailwind CSS v4, design tokens in `src/app/globals.css` |
| Database | Neon (Postgres) via `DATABASE_URL`; migrations run before every build |
| Files | Vercel Blob (photos/videos uploaded in the backoffice) |
| Hosting | Vercel (deploy on push) |
| Login | Own email + password (scrypt), signed cookie, lockout after 5 failures |

## Start a new client site

1. On GitHub, open this repository → **Use this template → Create a new repository**
   (private, named after the client). The new repo has a clean history.
2. Clone it and customise (see [CLAUDE.md](CLAUDE.md) → *Customising for a new client*):
   - `src/config/site.ts` — name, menu, contact channels, form topics
   - `src/config/items.ts` — what an item is called and which fields it has
   - `src/config/slots.ts` — page image places
   - `src/app/globals.css` + `src/app/layout.tsx` — colours and fonts
   - `src/content/*` — copy
3. **Vercel** → Add New → Project → import the new repository (preset: Next.js).
4. Vercel project → **Storage** → create/connect a **Neon** database and a **Blob** store
   (adds `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BLOB_READ_WRITE_TOKEN`).
5. Vercel → **Settings → Environment Variables**: `NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`
   (`openssl rand -base64 48`), `ADMIN_SETUP_CODE` (any code). Optional: Resend variables for
   email notifications (see `.env.example`).
6. Redeploy. Open `/admin`, create the first account with the setup code, add others in **Account**.
7. Domain: Vercel → Domains → add apex and `www`; point DNS as Vercel shows.

Environment variables, the database and uploaded files are **per client**: nothing is shared
between sites created from this template.

## Local development

```bash
npm install
cp .env.example .env.local     # fill NEXT_PUBLIC_SITE_URL; add DATABASE_URL, AUTH_SECRET, ADMIN_SETUP_CODE for the backoffice
npm run db:migrate             # if DATABASE_URL is set
npm run dev                    # http://localhost:3000 — backoffice at /admin
npm run typecheck
```

Any Postgres works locally (Docker: `docker run -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:16`).
Without a Blob token, uploads in `npm run dev` are saved to `public/uploads` (git-ignored).
Without `DATABASE_URL`, the site runs with default texts and empty lists.

## Project structure

```
src/
  config/        site.ts (identity, menu, channels) · items.ts (item model) · slots.ts (image places)
  content/       default copy per page (home, works, about, contact, site, legal)
  app/
    (site)/      public pages: /, /works, /works/[slug], /collections/[slug], /about, /contact, /privacy-policy
    admin/       backoffice pages and server actions
    actions/     public server actions (contact form)
    api/admin/   upload endpoint (Vercel Blob)
  components/
    site/        ItemCard, ItemGallery, ItemFilters, ContactForm, PageHero
    layout/      Header, Footer, SocialLinks
    ui/          Button, EditorialImage, BackgroundMedia, Reveal, Icons…
    admin/       backoffice UI kit, uploads
  lib/           db, items, texts, settings, images, media-slots, seo, admin/*
db/migrations/   SQL migrations, applied in order by scripts/migrate.mjs
```

## Keeping client sites up to date

Client repositories are independent copies. To bring a template improvement into a client
site, cherry-pick or port the change by hand (or add this repo as a second remote:
`git remote add template <url> && git fetch template` and cherry-pick the commits).
