# Stayora website

The marketing site for [Stayora](https://stayora.ro), a property management
system for short-term rentals and small hotels.

Live at **https://stayora.ro**

## Pages

The site is in Romanian at the root and in English under `/en/`.

| Path         | What it is |
|--------------|------------|
| `/`          | Landing page: features with screenshots, prices, the assistant and a contact form |
| `/faq/`      | Frequently asked questions |
| `/waitlist/` | Old address; sends visitors to the landing page |
| `/privacy/`  | Sends visitors to the privacy policy at app.stayora.ro/legal |
| `/terms/`    | Sends visitors to the terms at app.stayora.ro/legal |

## How it's built

Plain HTML, CSS and JavaScript, with no framework and no build step.

- `index.html`, `faq/`, `waitlist/`, `privacy/`, `terms/`: Romanian pages
- `en/`: the same pages in English
- `prices.js`: **the only place to change prices and trial days**; pages show them with
  `<stayora-price of="start">` and `<stayora-trial>`
- `measure.js`: **the only place for the Google Ads and Meta ids**, plus the cookie question.
  While the ids are empty nothing loads and nobody is asked. Never put access tokens in it
- `account-created/`: hidden page the app opens after a sign-up, so the ad can be credited
- `style.css`: all styles, using the app's colours and sizes
- `script.js`: header line and contact form
- `public/`: logos, icons, the Inter font and app screenshots (`public/screens/ro`,
  `public/screens/en`: `.jpg` originals, `.webp` files used by the pages, `-phone` crops)
- `robots.txt`, `sitemap.xml`: search engine files
- `functions/api/contact.js`: Cloudflare Pages Function that sends contact and
  waitlist messages by e-mail through [Resend](https://resend.com)

## Run it locally

Static pages only (the contact form won't send):

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

With the contact function, using Cloudflare's
[Wrangler](https://developers.cloudflare.com/workers/wrangler/):

```sh
npx wrangler pages dev .
```

The function needs these variables, set in a local `.dev.vars` file
(gitignored) or in the Cloudflare dashboard:

```
RESEND_API_KEY=...
RESEND_FROM_EMAIL=...
CONTACT_TO_EMAIL=...
```

## Deploy

Pushing to `main` publishes the site to GitHub Pages through GitHub Actions
(`.github/workflows/static.yml`); `CNAME` points it at stayora.ro.

stayorahq.tech shows the same files from the Vercel project `stayorahq-site`.
It does not follow `main`; publish it from an up-to-date `main`:

```sh
npx vercel link --project stayorahq-site
npx vercel deploy --prod
```

`vercel.json` makes Vercel serve the whole folder, not just `public/`. The canonical
links name www.stayora.ro on both domains on purpose, so they don't compete in search.

GitHub Pages only serves static files, so the contact function runs only
when the site is hosted on Cloudflare (`wrangler.jsonc`).
