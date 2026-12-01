# Supabase setup for Muzie Content Studio

The project is configured to use the Supabase project URL and **publishable** key provided for this workspace. The publishable key is meant to be included in browser code; it is not an admin credential. Never put a `service_role` or secret key in this repository.

## One-time database setup

1. In Supabase, create the admin account you will use to sign in under **Authentication → Users**. In **Authentication → Settings**, disable open public sign-ups for this portfolio admin.
2. Open `supabase/schema.sql` (or the **Open schema.sql** link on the admin setup screen) and verify the allowlist email matches that account. It is prefilled with `ahnafabrarmusnad@gmail.com`. Paste the whole file into Supabase **SQL Editor** and click **Run**. The email in this public setup script is an identifier, not a password or database secret.
3. Open `/admin` (or `/admin.html`) and sign in with the email and password for the account you created. The portfolio header also has an **admin ↗** link. On Vercel, `/admin` is a clean alias for the admin sign-in page.
4. The first save creates the `main` content row. The public portfolio can read that row; only emails in `public.muzie_admins` can write it. The SQL enables Row Level Security and does not grant browser users access to a service-role credential.

If you need to add another editor later, create their Auth user, then add their lower-case email from the SQL Editor:

```sql
insert into public.muzie_admins (email)
values (lower('editor@example.com'))
on conflict (email) do nothing;
```

To remove an editor, delete their allowlist row in the SQL Editor.

## Vercel environment variables

In Vercel **Project → Settings → Environment Variables**, add these two names for Production, Preview, and Development:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

The static build injects them into the browser config and publishes the portfolio itself as the domain root, so visitors can open `https://your-project.vercel.app/` without adding `/Muzie.html`. The named `Muzie.html` route remains available for dashboard previews. The publishable key is intentionally public; do not add a `service_role` key. Redeploy after changing the variables.

## Run locally

```bash
python3 -m http.server 8000
```

- Portfolio: `http://localhost:8000/`
- Admin: `http://localhost:8000/admin.html`

The dashboard syncs its content, theme preferences, and compressed images to Supabase after sign-in. The site fetches the public content row on load and keeps a browser-local cache for offline fallback. A local-only mode remains available if Supabase is temporarily unavailable.
