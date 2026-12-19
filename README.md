# الشاهين Gift: website and admin panel (Next.js + Supabase)

The public site shows products, prices, deals and bundles. Customers cannot order or pay; they see prices only.
The owner changes everything from `/admin`.

| Address | What it is |
| --- | --- |
| `/` | The shop website |
| `/admin/login` | The owner's login page |
| `/admin` | Overview: featured deal, out-of-stock items, latest changes |
| `/admin/products` | Prices, names, photos, availability, the "new" badge, adding and deleting products |
| `/admin/deals` | Deal prices, switching deals on and off, choosing the "deal of the week" |
| `/admin/bundles` | Building bundles from products and wrapping extras; the total and the saving are worked out automatically |
| `/admin/wrapping` | Wrapping service prices and product categories |
| `/admin/settings` | Shop name, slogan, address, hours, phone, Facebook link, the top announcement bar, and "our work" photos |

A price change shows on the site right after saving. Pages are also refreshed every 5 minutes.

---

## 1. Run it on your computer

You need Node 18.18+ and Docker Desktop running.

```powershell
npm install
npx supabase@3.7.0 start
```

`supabase start` prints an **API URL** and a **Publishable key**. Copy `.env.example` to `.env.local` and fill them in:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Create an admin login (local only). Open Supabase Studio at http://127.0.0.1:54323, then:
1. **Authentication → Users → Add user**: type an email and a password, and tick *Auto confirm*.
2. **SQL Editor**: run
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'the-email-you-used';
   ```

Then start the site:

```powershell
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin.

`npx supabase@3.7.0 db reset` wipes the local database and loads the sample products again.

---

## 2. Put it online (free to start)

### a. Supabase (database, logins, photos)
1. Make a free project at https://supabase.com. Pick the region nearest Libya (Frankfurt, `eu-central-1`).
2. Link it and send the tables up:
   ```powershell
   npx supabase@3.7.0 login
   npx supabase@3.7.0 link --project-ref <project-ref>
   npx supabase@3.7.0 db push
   ```
   This creates the tables, security rules and the photo bucket, but **no sample products**. To start with the sample products, open `supabase/seed.sql`, paste it in the project's **SQL Editor** and run it. Then edit or delete the samples from the admin panel.
3. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up". Only people you add can log in.
4. **Authentication → Users → Add user**: create the owner's login, then run the `insert into public.admins ...` line from step 1 in the SQL Editor.
5. **Project Settings → API Keys**: copy the project URL and the publishable key.

### b. Website hosting
Vercel's free plan is for non-commercial use only, so for a shop use **Netlify** (free plan allows commercial sites) or **Cloudflare**.

Netlify:
1. Put this folder in a GitHub repository.
2. On https://app.netlify.com: **Add new site → Import an existing project**, and choose the repository. Netlify detects Next.js by itself.
3. Under **Environment variables** add the three values from `.env.example` (`NEXT_PUBLIC_SITE_URL` is the site's final address).
4. Deploy. Later you can connect a domain such as `alshaheengift.ly` or `.com` (about $10–15 a year).

In Supabase **Authentication → URL Configuration**, set *Site URL* to the website's address.

---

## 3. Free plan limits and what to watch

Supabase free plan (checked December 2026, see https://supabase.com/pricing):
- 500 MB database. Thousands of products would still fit.
- 1 GB of photo storage. Photos are shrunk to at most 1200 px before upload, so roughly 5,000–10,000 photos.
- 5 GB of data sent per month. Photos are served through the website's image cache, so Supabase sends each photo rarely.
- **The project is paused after 7 days without activity.** A shop site with visitors stays active; if it ever pauses, press *Restore* in the dashboard.
- **No automatic backups on the free plan.** See below.

If the shop grows past this, Supabase Pro is about $25 a month and removes the pause and adds daily backups.
The Laravel + Filament version in the other folder is the alternative for running everything on your own server.

### Backups
Once a month (or after big changes) run:

```powershell
npx supabase@3.7.0 db dump --data-only -f backup-data.sql
```

and keep the file somewhere safe. Photos can be downloaded from **Storage → product-images** in the dashboard.

---

## How it is built

- `supabase/migrations/` tables, security rules (anyone can read; only people in `admins` can change things) and the photo bucket.
- `supabase/seed.sql` sample products, deals, bundles and wrapping prices.
- `src/lib/catalog.ts` loads everything and works out deal prices, discounts, bundle totals and savings.
- `src/app/page.tsx` the website.
- `src/app/admin/` the admin panel. `actions.ts` holds every save, each one checking that the user is an admin, logging the change and refreshing the site.
- `src/middleware.ts` sends anyone who is not logged in from `/admin` to the login page.
