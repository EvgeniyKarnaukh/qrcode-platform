# 0005. Languages: one URL per language, texts in messages/

Status: accepted, 2026-11-29

## Decision

- Pages live under `app/[lang]/`. English is the default and has **no prefix** (`/create`); `proxy.ts`
  rewrites it to `/en/create` and redirects `/en/...` to the unprefixed path (308). Other languages
  get a prefix (`/de/create`). We never redirect by browser language; the visitor picks.
- Route handlers (`app/api`, `app/auth`, `app/qr`) stay outside `[lang]`. Shared pieces stay in
  `app/_components` and `app/_lib`; pages import them as `@/app/_components/...`.
- Only languages in `LOCALES` (`modules/i18n/domain/locales.ts`) exist; any other prefix is a 404.
  The language switcher appears once there are two.
- Legal pages stay English (the binding text); translations may be added later as convenience copies.

## How to write a page

1. Texts go in `messages/<namespace>/en.ts` (default export, plain object, English is the source of
   truth) with `messages/<namespace>/index.ts`:
   `export default defineMessages(en, {})`, later `{ de: () => import("./de.ts") }`.
   One namespace per feature; a feature changes only its own folder.
2. Server Components and `generateMetadata`: `const t = await getMessages(messages)` from
   `@/modules/i18n/server`. A missing key in a translation falls back to English, key by key.
3. Client Components never load catalogs: the server parent passes the slice they need
   (`<LoginForm t={t.form} />`). Type it with `Messages<typeof en>` exported from the namespace.
4. Server Actions cannot read the page language: they return **error codes**, the form maps them to
   text (`t.errors[state.error]`).
5. No sentences glued from pieces. Use `format(str, { name })`, `formatParts(str, { email: <strong/> })`
   for markup inside a sentence, `plural(locale, n, { one, other })`, and Intl via `formatNumber`,
   `formatPrice`, `formatDate`.
6. Links: `const to = await getHref(); to("/create")` on the server, or `href(locale, path)`. Client
   components get ready-made hrefs as props.
7. Metadata: `alternates: { canonical, languages: languageAlternates(path) }` for hreflang.
8. `revalidatePath` uses the route, e.g. `revalidatePath("/[lang]/dashboard", "page")`.

Emails use English templates for now; they get a language when accounts store one.
