# Iran-host edition (branch `claude/iran-host`)

The site is built to plain files so it runs on ordinary PHP hosting in Iran (Iran Server, cPanel/DirectAdmin),
with no Vercel or Supabase dependency.

- `npm run build:iran` → `dist/client/` is the whole website (upload its contents to `public_html`).
  Every catalogue page is pre-rendered to HTML; `/warranty/<code>` and other dynamic addresses are served by
  `_shell.html` through `public/.htaccess` (Apache/LiteSpeed) or `public/web.config` (IIS).
- `public/api/` is the warranty backend (PHP 7.4+, MySQL/MariaDB):
  - `index.php?a=lookup|activate|contact` — public; activation needs name + Iranian mobile, email optional.
  - `index.php?a=login|me|stats|variants|batches|make_batch|make_model|codes|search|void|messages|password|logout` — staff (session cookie).
  - `install.php` — one-time web installer: creates tables (`sql/schema.sql`), loads the 611 order variants (`sql/seed.sql`),
    creates the staff account and writes `config.php` (git-ignored). Locked once `config.php` exists; re-running it after
    deleting `config.php` keeps the data and resets the staff password.
- The client calls the API through `src/lib/api.ts`.
