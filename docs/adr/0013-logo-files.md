# ADR 0013: Uploaded logos are files in Cloudflare R2, with a copy in the database

Status: accepted · 2026-12-22

## Context
An uploaded logo is a small PNG (at most 256 px, 200 KB as base64), made in the browser. It was stored
inside every design (`codes.style`, `brand_kits.style`), so an agency with one logo on 50 codes stored it
50 times, and each list of codes read all of it from Supabase. Existing codes and logos must keep
working during and after the move.

Print files (SVG, PNG, PDF, ZIP, the tender report) are made on request from the code and its design.
They are not stored anywhere, and storing them would only make them go out of date.

## Decision
- A logo is one immutable file named after its SHA-256. The design keeps `{ "kind": "file", "file": id }`.
- `modules/files` owns the table `logo_files` (the file as base64, and which R2 bucket has it) and the bucket.
  - **Save** (`storeDesign`, called by `modules/codes` and `modules/brand-kits`): database copy first, then R2.
    If the database copy fails, the picture stays inside the design, as before.
  - **Show** (`loadDesigns`, before `parseQrStyle`): memory, R2, then the database copy. After an R2 failure
    the server skips R2 for a minute. A file from R2 must match its hash.
  - **Nightly** (`/api/cron/files`): copies to R2 what is not there, and deletes files that no code and no
    brand kit has used for 30 days.
- Designs with the logo inside stay valid for good. They become files the next time they are saved.
- `parseQrStyle` does not accept `kind: "file"`, so a form can never point to somebody else's file.
- R2 is called over its S3 API with the Cloudflare token we already have; no SDK, no new secret.
- The bucket is private. Browsers get the logo inside the page, as before.

## Consequences
- Redirects do not touch any of this: a printed code works whatever happens to a logo (ADR 0003).
- With `R2_BUCKET` empty everything works from the database, so R2 can be switched off at any time.
- The database keeps one copy of each logo. That is the price of the fallback, about 40 KB per logo; dropping
  the copies of files already in R2 is possible later if the database grows too large.
- `r2_bucket` names the bucket, so pointing the site at a new bucket makes the nightly job fill it.
- **A new table or column that stores a design must be added to `unused_logo_files` and
  `delete_unused_logo_files`**, or its logos are deleted after 30 days.
- Going back to code from before this ADR hides the logos of designs saved since; the migration file has the
  SQL that puts them back into the designs first.
