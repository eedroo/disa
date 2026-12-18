# CLAUDE.md — portfolio template

Reusable **portfolio website + backoffice** (Next.js App Router, TypeScript, Tailwind v4,
Neon Postgres, Vercel Blob, Vercel hosting). Each client site is a new repository created
from this template with GitHub's "Use this template", then customised.

## Commands

```bash
npm install
npm run dev         # http://localhost:3000 (uploads go to public/uploads without a Blob token)
npm run typecheck   # tsc --noEmit — run before every commit
npm run build       # runs db migrations (if DATABASE_URL) then next build
npm run db:migrate
```

Local database: any Postgres works (`DATABASE_URL=postgres://user:pass@localhost:5432/db`),
or a Neon branch. Without `DATABASE_URL` the public site still runs with empty lists and
default texts, and the backoffice says it is not configured.

## Where things live

| What | File |
| --- | --- |
| Site name, menu, contact channels, contact-form topics, backoffice locks | `src/config/site.ts` |
| What an "item" is (Work / Artwork / Project…), its extra fields, collections | `src/config/items.ts` |
| Named image places editable in the backoffice ("slots") | `src/config/slots.ts` |
| Default copy of each page (editable in backoffice → Texts) | `src/content/*.ts` |
| Colours (tokens), type scale | `src/app/globals.css` |
| Fonts | `src/app/layout.tsx` |
| Logo in header/footer, favicon | `src/components/layout/Header.tsx`, `Footer.tsx`, `src/app/icon.svg` |
| Public pages | `src/app/(site)/…` |
| Backoffice pages / server actions | `src/app/admin/(panel)/…`, `src/app/admin/actions/*.ts` |
| Data access (public) | `src/lib/items.ts`, `src/lib/texts.ts`, `src/lib/settings.ts`, `src/lib/media-slots.ts` |
| Data access (backoffice) | `src/lib/admin/queries.ts` |
| Schema | `db/migrations/*.sql` |

## How the content model works

- **Items** (`items` table): fixed core columns (title, slug, collection, summary, description,
  published, featured, position) + `fields jsonb` for client-specific attributes. The extra
  fields are declared in `src/config/items.ts` → `fields`; the backoffice form, the public
  detail page, card lines (`showOnCard`), status labels (`badge`) and filters (`filter`) are
  all generated from that list. **Adding a field never needs a migration.**
- **Item images** (`item_images`): ordered; the first one is the cover.
- **Collections** (`collections`): optional grouping with its own page (`/collections/<slug>`).
  Turn off with `items.collections.enabled = false`.
- **Image places / slots** (`media_slots`): every fixed page image is requested by name with
  `photo("<slot>", "alt")` or `media(...)` (photo + optional background video) from
  `src/lib/images.ts`, and rendered with `EditorialImage` / `BackgroundMedia`. Resolution order:
  upload saved in backoffice → `public/images/<slot>.(webp|jpg|png…)` → neutral placeholder that
  names the slot. `borrowsFrom` lets a slot show another slot's image until it has its own.
- **Texts** (`content_texts`): `getTexts("<page>")` returns `src/content/<page>.ts` with the
  backoffice overrides applied by path (`home.hero.title`). Lists of strings are edited as
  paragraphs. Keys `href`, `src`, `alt`, `slot`, `image`, `media`… are never editable.
- **Settings** (`settings`): contact/social values keyed by `channels[].key` in `src/config/site.ts`.
- **Messages** (`messages`): contact form submissions; optional email via Resend (`.env.example`).

## Recipes

- **Add an item field** → add it to `items.fields` in `src/config/items.ts`. Done.
- **Add an image place** → add it to `slotGroups` in `src/config/slots.ts`, then use
  `photo("<slot>", "alt")` in the page's content file and render it with `<EditorialImage>`.
- **Add an editable page** → create `src/content/<page>.ts`, register it in `pages`,
  `textPageLabels` and `textPageLinks` in `src/lib/texts.ts`, create the route in
  `src/app/(site)/<page>/page.tsx` reading `await getTexts("<page>")`, add it to `navigation`.
- **Rename /works** → change `items.basePath` and rename the folder `src/app/(site)/works`
  (same for `collections.basePath` and `src/app/(site)/collections`).
- **Schema change** → add `db/migrations/00N_description.sql` (idempotent: `IF NOT EXISTS`).
  Never edit a migration that has already run in production.
- **New contact channel** → add to `channels` in `src/config/site.ts` (icon list in
  `src/components/layout/SocialLinks.tsx` / `src/components/ui/Icons.tsx`).

## Conventions and rules

- Components use only the token names from `globals.css` (`bg-paper`, `text-ink`, `border-line`,
  `text-muted`, `text-accent`, `bg-accent-soft`, `bg-surface`, `bg-ink-soft`). Restyle by changing
  token values, not by hard-coding colours.
- Public pages are static and revalidated on every backoffice save (`revalidateSite()`); new
  item/collection pages are generated on demand. No redeploy is needed for content.
- Every server action in `src/app/admin/actions` starts with `requireAdmin()` (via `db()`).
- Admin forms use `ActionForm` + `useActionState` + `handle()` so validation errors come back
  as messages. Throw `FormError` for user-facing errors.
- Do not import values (non-components) from a `"use client"` module into a server component:
  shared class names live in `src/components/admin/styles.ts` for that reason.
- Backoffice UI copy is in English; site copy language is set per client in `src/content`.
- Never commit `.env*` files or real client photos to the template.
- Security headers / CSP are in `next.config.ts`. If a client site embeds third-party content
  (maps, video players, analytics), extend the CSP there.

## Customising for a new client (checklist)

1. `src/config/site.ts`: name, tagline, lang/locale, theme colour, menu, channels, topics.
2. `src/config/items.ts`: singular/plural words, fields, collections on/off, enquire button.
3. `src/config/slots.ts`: the page image places the design needs.
4. `src/app/globals.css` tokens + fonts in `src/app/layout.tsx`, logo in Header/Footer, `icon.svg`.
5. `src/content/*`: real copy (SEO titles/descriptions included); `src/content/legal.ts`: real privacy text.
6. Adapt/add pages and sections in `src/app/(site)` to the client's design.
7. Update `README.md` (top section) for the client.
