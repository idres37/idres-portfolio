# Content guide

How to add work, update the site and deliver files to clients. There are two ways to edit:

- **In the browser**: `https://YOUR-DOMAIN/admin/` (Decap CMS). It is easiest on a laptop. Setup is at the end of this guide.
- **In the files**: edit the JSON in `content/` and drop images in `public/uploads/`. Then commit and push.

Either way, every change is a Git commit, and Cloudflare redeploys the site in about 3–5 minutes.

> Replace the sample content first. Every sample file has `"placeholder": true` and a visible "placeholder" note.
> Change it to `false` (or delete the sample project) when you add real work.

---

## 1. Add a project (case study)

### Step 1: images

Create a folder `public/uploads/projects/<slug>/`. The slug is the project's URL name: English, lowercase, with dashes, e.g. `saffron-kitchen-reels`.

| File | Size | Notes |
| --- | --- | --- |
| `cover.jpg` | 2000 px wide, 16:10 or 4:3 | Used in grids, the case-study header and the Open Graph image |
| `g1.jpg`, `g2.jpg`… | up to 2000 px on the long side | Gallery. Portrait and landscape can be mixed (masonry). |
| `ba-before.jpg` / `ba-after.jpg` | same size and framing | Before/after slider (retouching, colour grade) |
| `preview.mp4` (optional) | 3–6 s, muted, 720p, < 1.5 MB | Plays on hover in the grid (desktop only) |

Export JPG at quality 85–90. **Don't** shrink images yourself: the build makes AVIF/WebP copies at 480/960/1600 px automatically.
Remove GPS location from the photo metadata if the location is private.

### Step 2: the project file

Copy `content/projects/oud-perfume-product.json` to `content/projects/<slug>.json` and edit it. The fields:

```jsonc
{
  "slug": "saffron-kitchen-reels",       // must equal the file name
  "placeholder": false,
  "year": 2026,
  "category": "reels",                   // photography | video | reels | branding | design
  "industries": ["restaurants"],         // restaurants | clinics | real-estate | events | brands
  "featured": true,                      // show on the home page (5 max are shown)
  "order": 1,                            // lower = earlier in lists
  "cover": "/uploads/projects/saffron-kitchen-reels/cover.jpg",
  "previewVideo": "/uploads/projects/saffron-kitchen-reels/preview.mp4",   // optional
  "tools": ["Sony A7 IV", "Premiere Pro"],
  "video": {                             // optional main video
    "provider": "youtube",               // youtube | vimeo | file
    "id": "dQw4w9WgXcQ",                 // YouTube/Vimeo ID, or full MP4 URL for "file"
    "vertical": true,                    // true = 9:16 reel → shown in a phone frame
    "chapters": [{ "time": 0, "label": "Intro" }, { "time": 42, "label": "Behind the scenes" }]
  },
  "ar": { … },                           // Arabic text (same fields as "en")
  "en": {
    "title": "Saffron Kitchen — Ramadan reels campaign",
    "summary": "One sentence shown on cards and in search results.",
    "client": "Saffron Kitchen",
    "role": "Concept, filming, editing",
    "brief": "What the client needed (markdown).",
    "process": "How you did it (markdown).",
    "result": "What happened. Use real numbers when you have them (markdown).",
    "whatIDid": ["Concept & scripts", "Filming", "Editing & grading", "Captions"],
    "coverAlt": "Describe the cover image for blind visitors and Google",
    "metrics": [
      { "label": "Views", "value": 1200000, "suffix": "+" },
      { "label": "Bookings growth", "value": 85, "suffix": "%" }
    ],
    "gallery": [{ "src": "/uploads/projects/saffron-kitchen-reels/g1.jpg", "alt": "…", "caption": "optional" }],
    "beforeAfter": [{ "before": "/uploads/…/ba-before.jpg", "after": "/uploads/…/ba-after.jpg", "label": "Colour grade" }]
  }
}
```

**Case-study template.** A strong case study answers four questions in this order:

1. **Brief**: who the client is and what problem they had (2–3 sentences).
2. **Process**: your idea, the shoot, the edit, and one interesting decision you made.
3. **Result**: numbers (views, bookings, messages, sales, followers) and a client quote if you have one.
4. **What I did**: a bullet list of your roles. Employers scan this.

Add `metrics` only when the numbers are real. They animate as counters on the page.

### Step 3: check and publish

```powershell
npm run dev
```

Open `/ar/work/<slug>/` and `/en/work/<slug>/`. If the build stops with an error like `content/projects/x.json: en.coverAlt — Required`, the message tells you which field to fix.
Then commit and push. The project page, its grid card, its Open Graph image and its sitemap entry are created automatically.

## 2. Videos

Keep large videos **out of the repo**. The free hosting has limits, and phones load embedded players more efficiently.

| Use | Where to host | In the JSON |
| --- | --- | --- |
| Case-study films, showreel | YouTube (unlisted is fine) or Vimeo | `"provider": "youtube", "id": "<the ID after v=>"` |
| Reels (9:16) | YouTube Shorts, or an MP4 on Bunny Stream / Cloudflare Stream | `"vertical": true` |
| Home-page hero loop | MP4 on Bunny / Cloudflare R2, 10–20 s, muted, 720p, ≤ 8 MB | `NEXT_PUBLIC_SHOWREEL_MP4` env var |
| Hover previews | Tiny MP4 in `public/uploads/…` (< 1.5 MB) | `"previewVideo"` |

Captions (`.vtt`) and chapters work for MP4 files. Chapters also work for YouTube.

## 3. Other content

| What | File | Notes |
| --- | --- | --- |
| Reels grid (home and `/reels/`) | `content/social.json` → `reels` | Poster image 1080×1920 in `public/uploads/reels/` |
| Instagram block | `content/social.json` → `instagram` | 6 square images that link to your posts. No Instagram script loads, which keeps it fast and private. |
| Testimonials and client logos | `content/testimonials.json` | Optional `video` (vertical works). Logos as light-coloured SVG/PNG. |
| Services, packages, process, FAQ | `content/services.json` | Package price labels are text, e.g. "from 1,500 LYD". |
| Quote-builder prices | `content/pricing.json` | Dashboard → الإعدادات / Settings → Quote builder prices. |
| Industry landing pages | `content/industries.json` | Their SEO titles and keywords drive local search ("تصوير فيديو بنغازي"). |
| About, timeline, skills, tools, Hire-me, CV | `content/about.json` | Regenerate the CV PDF afterwards (below). |
| Gear page | `content/gear.json` | Images in `public/uploads/gear/` |
| Journal and behind the scenes | `content/journal/<slug>.json` | `"bts": true` also shows the post on the About page. |
| Contact details, availability, socials, stats | `content/settings.json` | Dashboard → الإعدادات / Settings → Contact, availability & numbers. |
| Social icons (top bar, footer, menu, card) | `content/settings.json` → `social` | An icon appears as soon as its link is filled in and hides when the field is empty or still a placeholder. Order: Instagram, YouTube, Behance, LinkedIn. |

### CV PDF

After you change `content/about.json`, run these one after another:

```powershell
npm run build
```

```powershell
npm run cv:pdf
```

```powershell
npm run cv:pdf -- --locale ar
```

Commit the new PDFs in `public/cv/`. The "Download CV" button links to `public/cv/idres-alsharif-cv.pdf`.
Employers can also build a custom portfolio PDF from selected projects at `/en/portfolio-pdf/`. That page uses the browser's "Save as PDF", so nothing needs to be generated.

---

## 4. Private client galleries

Deliver photos and videos to a client on a password-protected page with download buttons and a comments box for revision notes.

**How it works**

- The files live on external storage, not in the repo or the public site.
- The gallery list (titles, links) is stored in **Cloudflare KV**, together with a *hash* of the password, never the password itself.
- The page `/ar/client/<gallery-id>/` asks for the password. A Cloudflare Worker route checks it and sets a secure 7-day cookie, and only then returns the file list.
- Wrong guesses are rate-limited (8 per minute).

**One-time setup**

1. `GALLERY_SECRET` (a random string of 32+ characters) and `ADMIN_PASSWORD` are Cloudflare secrets, set with `npx wrangler secret put NAME` (see DEPLOYMENT.md, section 3).
2. In your local `.env.local` add `SITE_URL` and the same `ADMIN_PASSWORD` (see `.env.example`). The upload script on your computer uses them to talk to your site.
3. Pick file storage. **Cloudflare R2** (10 GB free, no download fees) or **Bunny Storage** (very cheap) both give direct links. Google Drive / Dropbox links work too, but downloads are less smooth.

**Each delivery**

1. Upload the files to a folder with a long, unguessable name, e.g. `galleries/ahmed-wedding-7f3k9q/`. Also make small thumbnails (about 600 px) for the grid, and optionally a ZIP of everything.
2. Copy `private-galleries/example.json` to `private-galleries/<gallery-id>.json` and fill it in: title, client, a **long password**, optional `expires` date and message, and one entry per file (`thumb`, `full`, `download`).
   This folder is git-ignored, so your plain password never reaches GitHub.
3. Publish it:
   ```powershell
   npm run gallery:upload -- private-galleries/<gallery-id>.json
   ```
4. Send the client the link `https://YOUR-DOMAIN/ar/client/<gallery-id>/` (or `/en/…`), and send the password **in a separate message**.
5. Read the client's comments on the same page with the password. To remove the gallery later:
   ```powershell
   npm run gallery:upload -- private-galleries/<gallery-id>.json --delete
   ```

> The password protects the gallery page and its file list. The file links themselves are only as private as their
> unguessable URLs, so don't share them elsewhere, and delete the files from storage after the client has downloaded them.
> Browsers open cross-site files in a new tab instead of downloading them directly; the ZIP is the easiest option for clients.

To test galleries locally run `npm run dev:functions` (wrangler). `npm run preview` shows "not configured".

## 5. Insights (most-clicked projects)

With Plausible analytics turned on (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN`), the site records the events "Project Click", "WhatsApp Click", "Quote Built", "Contact Submit", "CV Download", "Video Play", "Language Switch" and "Portfolio PDF".

- In Plausible → Site settings → Goals, add these as **custom event** goals, and add the custom properties `project` and `source`.
- For the private dashboard at `/en/insights/`, set `ADMIN_PASSWORD` and `PLAUSIBLE_API_KEY` as Cloudflare secrets. It shows the top projects and the WhatsApp clicks by source over the last 30 days.
- Using Umami instead? The events are sent the same way, so view them in the Umami dashboard. `/insights/` only reads Plausible.

---

## 6. Editing without code (Decap CMS)

The editor at `/admin/` saves straight to GitHub. Netlify Identity and Git Gateway are **not** used (they are deprecated).
You log in with your GitHub account, through a GitHub OAuth app (`Idres Portfolio CMS`), with small functions of this site doing the sign-in (`functions/api/auth.ts`, `auth-device.ts`, `callback.ts`).

**How login works now (no secret needed):** "Login with GitHub" opens a small window with an 8-character code.
Press **Copy & open GitHub**, paste the code on GitHub, press **Continue** then **Authorize**. The window closes by itself
and you stay logged in on that browser. (GitHub may first ask you to confirm by email: enter the code it sends you.)
This uses GitHub's *device flow*, enabled in the OAuth app ("Enable Device Flow").

Optional, for one-click login instead: generate a client secret in the OAuth app and set it with
`npx.cmd wrangler secret put GITHUB_CLIENT_SECRET` (on Windows PowerShell use `npx.cmd`).

**One-time setup (about 10 minutes)**

1. In `public/admin/config.yml`, set `repo: YOUR-GITHUB-USERNAME/idres-portfolio` and `site_url`. Commit and push.
2. GitHub → Settings → Developer settings → **OAuth Apps** → New OAuth App:
   - Application name: `Idres portfolio CMS`
   - Homepage URL: `https://YOUR-DOMAIN`
   - Authorization callback URL: `https://YOUR-DOMAIN/api/callback`

   Create it, then generate a **client secret**.
3. Put the Client ID in `wrangler.toml` (`GITHUB_CLIENT_ID`), and set the secret from a terminal (it asks for the value):
   ```powershell
   npx wrangler secret put GITHUB_CLIENT_SECRET
   ```
   Also set `base_url` in `public/admin/config.yml` to your site address.
4. Open `https://YOUR-DOMAIN/admin/` → "Login with GitHub". Only people with write access to the repository can save.

**Using it**

- **Projects** and **Journal** are lists: "New Project" creates a new file. Fill the `slug` first (English, dashes).
- **Site content** holds About/CV, Services, Testimonials, Industries, Gear and Social.
- Images you upload go to `public/uploads/projects/<slug>/` automatically.
- Each "Publish" is a commit, and the site updates after the Cloudflare build (about 3–6 minutes).

To edit locally without logging in, run `npm run dev` and, in a second terminal, `npx decap-server`. Then open http://localhost:3000/admin/index.html.
