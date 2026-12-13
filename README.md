# Zeal Icon Advertisement

Public-facing React site for Zeal Icon Advertisement. The admin/CMS portal is maintained separately.

## Current site

- Home page with a hero and animated, keyboard-accessible services marquee.
- Photography gallery with categories, photo/video filters, and a keyboard-accessible lightbox.
- Videography gallery with Weddings & Celebrations and BTS demo clips. External demo media includes creator/license links and is not represented as studio client work.
- About, Contact, Magazines-coming-soon, and Articles-coming-soon pages.
- Contact inquiries are submitted to Supabase when the project is configured. There is no localStorage submission fallback; failures are reported to the visitor.

## Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/photography` | Photography gallery |
| `/videography` | Wedding and BTS video demos |
| `/about` | About the studio |
| `/contact` | Inquiry form and contact links |
| `/magazines` | Coming soon |
| `/articles` | Coming soon |
| `/book` | Redirects to `/contact` |
| `/home` | Redirects to `/` |

## Requirements

Vite 8.3.0 requires Node.js `^20.19.0 || >=22.12.0` (Node 20.19.x or 22.12+). Use a supported Node version and npm.

## Local development

```bash
npm install
npm run dev
```

Run the configured linter with `npm run lint`. `npm run build` builds the site and runs the postbuild sitemap generator. Set `VITE_SITE_URL` to the production site origin to generate absolute sitemap and canonical URLs. Without it, the build warns and skips sitemap generation; local route canonicals use the current origin.

## Environment

Copy `.env.example` to `.env` and set:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SITE_URL=
```

Only the Supabase anon/public key may be used in frontend configuration. Never expose a service-role key or other secret through a `VITE_*` variable. If Supabase is not configured, inquiry submission reports an unavailable service and provides the studio email instead of claiming success.

## Supabase

Run `supabase/schema.sql` in the Supabase SQL editor. It defines:

- `photographs`, whose published rows are publicly readable through RLS. The current gallery still uses placeholder data; live Supabase photo reads are not implemented here.
- `inquiries`, which permits validated public inserts but has no public read policy. Review submitted inquiries in the Supabase dashboard or a separately maintained admin tool. No email/WhatsApp notification service is configured.

Configure the project URL and anon key in the deployment environment. The database migration must be applied to that project before contact submissions can succeed.

## Content and external services

Photography placeholders and studio contact/social links are in `src/data/placeholderContent.js` and `src/lib/navigation.js`. Gallery photos use local assets and Unsplash URLs. Demo videos use third-party sources, including Wikimedia Commons; retain their displayed attribution/license links and confirm rights for the intended use.

## Project structure

- `src/components/`: layout, home, contact, gallery, and UI components
- `src/pages/`: route page components
- `src/lib/`: navigation, Supabase client, SEO metadata, and helpers
- `public/`: static brand and website content
- `scripts/generate-sitemap.js`: build-time sitemap generation when `VITE_SITE_URL` is set
- `supabase/schema.sql`: database tables and RLS policies
