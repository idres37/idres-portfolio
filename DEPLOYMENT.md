# Deployment (Netlify)

The site is a static export, built into `out/`. Netlify serves it and adds forms, functions and redirects.
Everything below fits in Netlify's **free** plan.

## Before the first deploy

1. Replace the placeholders in `src/config/site.ts`: WhatsApp number, phone, email, social links and `url`.
   Search the repo for `TODO(placeholder)`.
2. Put your real CV text in `content/about.json`. Then run `npm run build` and `npm run cv:pdf` (see CONTENT_GUIDE.md).
3. Check that it builds and the tests pass. Run these one after another:

```powershell
npm run build
```

```powershell
npm test
```

```powershell
npm run test:e2e
```

## 1. Push to GitHub

1. Create an **empty** repository on GitHub, e.g. `idres-portfolio` (private or public).
2. In the project folder, run:

```powershell
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/idres-portfolio.git
git push -u origin main
```

`.gitignore` already keeps out `node_modules`, the build output, generated images, `.env*` files, raw video files and your private gallery files.

## 2. Connect the repo in Netlify

1. https://app.netlify.com → **Add new site → Import an existing project → GitHub** → pick the repo.
2. The build settings are read from `netlify.toml`, so leave the form as it is:
   - Build command: `npm run build`
   - Publish directory: `out`
   - Functions directory: `netlify/functions`
   - Node version: 22
3. **Deploy**. The first build takes about 3–5 minutes because it encodes every image; later builds are faster.

`netlify.toml` sets `NETLIFY_NEXT_PLUGIN_SKIP=true`. This is a pure static site and doesn't need Netlify's Next.js server adapter.

## 3. Environment variables

Netlify → **Site configuration → Environment variables**. All of them are optional; add only what you use.
`.env.example` explains each one.

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your final domain (canonical links, sitemap, Open Graph). **Set this.** |
| `NEXT_PUBLIC_SHOWREEL_MP4` | Hero video loop |
| `NEXT_PUBLIC_CAL_LINK` | Booking calendar on the contact page |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Analytics |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `SITE_RECAPTCHA_KEY`, `SITE_RECAPTCHA_SECRET` | Optional reCAPTCHA on the contact form |
| `GALLERY_SECRET` | Private client galleries |
| `ADMIN_PASSWORD`, `PLAUSIBLE_API_KEY` | `/insights/` dashboard |

`NEXT_PUBLIC_*` values are built into the pages. After changing one, trigger a new deploy (**Deploys → Trigger deploy**).

## 4. Domain and HTTPS

1. **Domain management → Add a domain**, e.g. `idres-alsharif.com` (a `.com` or `.ly`).
2. Either point your registrar's nameservers to Netlify DNS (simplest), or add the records Netlify shows: `A` for the root domain and `CNAME www`.
3. HTTPS: Netlify issues a free Let's Encrypt certificate automatically. Then turn on **Force HTTPS**.
4. Update `NEXT_PUBLIC_SITE_URL` and `site_url` in `public/admin/config.yml` to the new domain, and redeploy.

## 5. Redirects (already in `netlify.toml`)

| From | To |
| --- | --- |
| `/` | `/en/` for browsers set to English, otherwise `/ar/` (302) |
| `/ar/client/<id>/`, `/en/client/<id>/` | the gallery page (rewrite) |
| `/cv` | the CV PDF |
| `/hire` | `/en/hire/` |
| unknown `/ar/…`, `/en/…` | the Arabic / English 404 page |

Add your own short links in the same file (e.g. `/ig` → `/ar/?utm_source=instagram`).

## 6. Contact form (Netlify Forms)

The form is detected automatically from `public/__forms.html` on each deploy.

1. **Forms** tab → confirm a form named **contact** appears after the first deploy. If it doesn't, check **Forms → Enable form detection**.
2. **Email notifications**: Site configuration → **Notifications → Emails and webhooks → Form submission notifications → Add notification → Email**. Enter your email and choose the form `contact`.
3. **Spam**: honeypot and Netlify's built-in Akismet filter are always on. Suspected spam goes to **Forms → Spam submissions**; check it once a week.
4. **Optional reCAPTCHA v2**: create keys at https://www.google.com/recaptcha/admin (type "Checkbox v2", add your domain). Add the three variables from section 3, add `data-netlify-recaptcha="true"` to the `<form>` in `public/__forms.html`, and redeploy.
   Only do this when spam actually becomes a problem: the honeypot is usually enough, and the checkbox slows real clients down.

The free plan includes 100 submissions per month. Most inquiries will arrive on WhatsApp anyway.

## 7. Speed on the free tier

- Images are compressed at build time (AVIF/WebP, 4 sizes). Keep originals at most 2000 px and about 1 MB.
- Host videos on YouTube/Vimeo or Bunny Stream / Cloudflare Stream / R2, never in the repo (see CONTENT_GUIDE.md).
- Fingerprinted files (`/_next/static`, `/_img`, fonts) are cached for a year, and the PWA caches pages for offline visits.

## 8. Post-deploy checklist

- [ ] `https://YOUR-DOMAIN/` redirects to `/ar/` (and to `/en/` from an English browser).
- [ ] The language switch keeps you on the same page. Arabic is right-to-left, English left-to-right.
- [ ] Send a test message from `/ar/contact/` and `/en/contact/`: the success message shows, it appears in **Forms**, and the email notification arrives.
- [ ] The WhatsApp buttons open a chat with **your** number and a message that matches the page (project or package name).
- [ ] `/en/hire/` → **Download CV** downloads the PDF, and the LinkedIn link is yours.
- [ ] `/ar/card/` → "Save contact" adds you to a phone's contacts. Scan the QR code with a phone.
- [ ] Share a project link in WhatsApp and in https://www.opengraph.xyz: the preview image and title show.
- [ ] `/sitemap.xml` and `/robots.txt` load and use your domain (not `example.com`).
- [ ] Google **Search Console**: add the domain property, then submit `https://YOUR-DOMAIN/sitemap.xml`.
- [ ] **Lighthouse** (Chrome DevTools → Lighthouse → Mobile) on `/ar/`, `/ar/work/` and one project: 90+ in all four categories. Or use https://pagespeed.web.dev.
- [ ] Rich results test (https://search.google.com/test/rich-results) on `/ar/` and `/ar/services/`: Person, LocalBusiness and FAQ are detected.
- [ ] On a phone: add the site to the home screen (PWA), switch to airplane mode, and open a visited page. It loads, and new pages show the offline screen.
- [ ] If set up: `/admin/` login works, a private gallery opens with its password, `/en/insights/` shows data.
- [ ] Remove or replace every placeholder project, testimonial and client logo.

## 9. Google Business Profile (local SEO in Benghazi)

A Business Profile is the biggest single boost for searches like "مصور في بنغازي" or "video production Benghazi".

- [ ] Create the profile at https://business.google.com as a **service-area business**: hide the home address, and set the service areas to Benghazi, Al-Bayda and the Green Mountain region.
- [ ] Primary category: **Photographer**. Secondary: Videographer, Video production service, Graphic designer, Marketing agency.
- [ ] Use exactly the same name, phone and website as on the site (`src/config/site.ts`). Consistency matters to Google.
- [ ] Description in Arabic first, then English, with your services and city names (reuse the industry page pitches).
- [ ] Services list with price ranges matching the packages page.
- [ ] Upload 20+ of your best photos and a few short videos, and keep adding new work every month.
- [ ] Ask every happy client for a Google review, and reply to each one. Put the review link in your WhatsApp quick replies.
- [ ] Post updates (new projects, Ramadan or wedding season offers) at least twice a month.
- [ ] Use the same name, phone and link on Instagram, Facebook, LinkedIn and Behance.
- [ ] Optional: in `src/lib/seo.ts` → `localBusinessLd`, add your Business Profile URL to `sameAs`.

## Updating the site later

- Content: use `/admin/` or edit files and push. Every push to `main` redeploys automatically.
- Deploy previews: open a pull request and Netlify builds a preview link, which is useful before big changes.
- Roll back: **Deploys** → pick an older deploy → **Publish deploy**.
