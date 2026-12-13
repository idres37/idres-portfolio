# Deployment (Cloudflare Workers)

The site is a static export, built into `out/`. Cloudflare serves it, and the small server-side parts
(contact form, private galleries, insights, dashboard login) run in one Worker (`worker/index.ts`, handlers in `functions/`).
Everything below fits in Cloudflare's **free** plan: unlimited bandwidth, 500 builds a month, 100,000 function calls a day.

## Before the first deploy

1. Replace the placeholders: `content/settings.json` (WhatsApp, email, social links) or use the dashboard at `/admin/`.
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

`.gitignore` already keeps out `node_modules`, the build output, generated images, `.env*` files, raw video files and your private gallery files.
The repository for this site is `idres37/idres-portfolio` (public, so no paid plan is needed anywhere).

## 2. Deploy (Cloudflare Workers + Workers Builds)

The live site is a Cloudflare **Worker with static assets**: `wrangler.toml` points at `out/` (the site), `worker/index.ts` (the server-side routes)
and the KV namespace `DATA`. Address: https://idres-alsharif.e-alsharife.workers.dev

**Automatic deploys (every push, including dashboard "Publish")** use Cloudflare **Workers Builds**, connected to the
GitHub repository (no API token or GitHub secret needed). Setup, once: Cloudflare dashboard → Workers & Pages →
`idres-alsharif` → **Settings → Builds → Connect** → GitHub → `idres37/idres-portfolio`, branch `main`, with:

- Build command: `npm test && npm run build`
- Deploy command: `npx wrangler deploy`
- Build caching: on. Preview builds (other branches): off.

The unit tests run before the build, so a bad value saved from the dashboard stops the deploy and the live site keeps its
previous version. Build logs: the Worker → **Deployments** (or **Builds**). `.github/workflows/ci.yml` runs the same
tests on GitHub for every push, without deploying.

**Manual deploy** from your computer (after `npx wrangler login`):

```powershell
npm run build
```

```powershell
npx wrangler deploy
```

Create the KV namespace once with `npx wrangler kv namespace create idres-portfolio-data` and put its id in `wrangler.toml`.

## 3. Variables and secrets

Secrets are set from a terminal, one at a time (the value is asked for, never stored in the repo):

```powershell
npx wrangler secret put GALLERY_SECRET
```

| Name | Needed for |
| --- | --- |
| `GALLERY_SECRET` | Private client galleries (random, 32+ characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `ADMIN_PASSWORD` | Uploading galleries (`npm run gallery:upload`) and the `/en/insights/` dashboard |
| `GITHUB_CLIENT_SECRET` | Optional. Without it, `/admin/` login uses GitHub's device flow (a short code); with it, the classic one-click GitHub login |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL` | Email notification for every contact-form message (see section 6) |
| `RECAPTCHA_SECRET` | Optional reCAPTCHA on the contact form |
| `PLAUSIBLE_API_KEY`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | `/insights/` dashboard data |

Build-time values (`NEXT_PUBLIC_*`, see `.env.example`) go in the Worker → **Settings → Builds → Build variables**. After changing one, push to redeploy.

## 4. Domain and HTTPS

1. Worker → **Settings → Domains & Routes → Add → Custom domain**, e.g. `idres-alsharif.com`. If the domain is not on Cloudflare yet, Cloudflare guides you to add it (free) and change the nameservers at your registrar.
2. HTTPS is automatic.
3. Update `NEXT_PUBLIC_SITE_URL`, `base_url` and `site_url` in `public/admin/config.yml`, and the redirect URI of your GitHub OAuth app (`https://YOUR-DOMAIN/api/callback`), then redeploy.

## 5. Redirects and headers

Redirects live in `public/_redirects` (static) and `functions/` (dynamic); headers live in `public/_headers`. Unknown URLs get `out/404.html`.

| From | To |
| --- | --- |
| `/` | `/en/` for browsers set to English, otherwise `/ar/` (302, `functions/index.ts`) |
| `/ar/client/<id>/`, `/en/client/<id>/` | the gallery page (`functions/[locale]/client`) |
| `/cv` | the CV PDF |
| `/hire` | `/en/hire/` |
| unknown URLs | a bilingual 404 page (`out/404.html`, written by `scripts/postbuild.mjs`), status 404 |

Add your own short links in `public/_redirects` (e.g. `/ig https://instagram.com/idres_alsharif 302`).

## 6. Contact form

The form posts to `/api/contact` (`functions/api/contact.ts`).

1. Every valid message is saved in KV for 90 days (Cloudflare dashboard → **Storage & Databases → KV → idres-portfolio-data**, keys starting with `contact:`).
2. **Email notification** (recommended): create a free account at https://resend.com, make an API key, then set two secrets:
   `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (your own email, the one used for the Resend account). Without a verified domain, Resend only
   delivers to the account owner's address, which is exactly what you need here.
3. **Spam**: a hidden honeypot field and a per-visitor limit (5 messages per minute) are always on.
4. **Optional reCAPTCHA v2**: create keys at https://www.google.com/recaptcha/admin (type "Checkbox v2"). Set `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
   as a build variable and `RECAPTCHA_SECRET` as a secret. Only do this when spam really becomes a problem.

Most inquiries will arrive on WhatsApp anyway.

## 7. Speed on the free tier

- Images are compressed at build time (AVIF/WebP, 4 sizes). Keep originals at most 2000 px and about 1 MB.
- Host videos on YouTube/Vimeo or Bunny Stream / Cloudflare Stream / R2, never in the repo (see CONTENT_GUIDE.md).
- Fingerprinted files (`/_next/static`, `/_img`, fonts) are cached for a year, and the PWA caches pages for offline visits.

## 8. Post-deploy checklist

- [ ] `https://YOUR-DOMAIN/` redirects to `/ar/` (and to `/en/` from an English browser).
- [ ] The language switch keeps you on the same page. Arabic is right-to-left, English left-to-right.
- [ ] Send a test message from `/ar/contact/` and `/en/contact/`: the success message shows, it appears in the KV namespace, and the email notification arrives (if Resend is set up).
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
- Preview: every branch and pull request gets its own preview link, which is useful before big changes.
- Roll back: **Deployments** → pick an older deployment → **Rollback to this deployment**.
