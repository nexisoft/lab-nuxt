# One-time content updates

For changes to a live site's content that should go out with a deploy instead of being typed into the
CMS by hand: new pages or products, a menu rebuilt, pictures put in place.

1. Put the files the update needs in a folder here, e.g. `content-updates/2027-01-new-products/`
   (pictures, and a JSON file with the text). This folder is copied into the CMS image.
2. Write a migration in `src/migrations/` that reads them with
   `path.join(process.cwd(), 'content-updates', '<folder>')` and writes through the Local API with
   `req` (so it runs in the migration's transaction) and `context: { skipRevalidate: true }`.
3. Make it safe on any database: skip what is missing, fill only empty spots, never delete what an
   editor made. On a fresh install migrations run before the seed, so there may be nothing to change.

Migrations run once, when the CMS starts (src/instrumentation.ts). /health answers 503 until they have
finished, so a deploy waits for them and rolls back if one fails. The deploy takes a database backup
first. Uploaded files are not part of the transaction: a failed update can leave a few unused files
in the media folder, and running it again uploads them again.
