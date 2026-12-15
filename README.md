# Infin8 Labs website

The marketing site for Infin8 Labs, a software, data and AI studio in Hyderabad. It's a single-page React app with a small Express API that sends contact-form emails.

## Run it locally

```bash
npm install
npm start      # contact-form API on http://localhost:5000
npm run dev    # site on http://localhost:5173 (proxies /api to port 5000)
```

The API needs these values. Copy `.env.example` to `.env` for local work (`.env` is git-ignored, so it never gets committed), and set them in Vercel → Settings → Environment Variables for the live site:

| Variable       | What it is                                   |
| -------------- | -------------------------------------------- |
| `SMTP_USER`    | Gmail address the emails are sent from       |
| `SMTP_PASS`    | Gmail app password for that address          |
| `SMTP_SEND_TO` | Inbox that receives new enquiries            |

Without them, the form shows "The email service isn't configured yet" instead of sending.

## Change the content

Nearly all copy lives in [`src/data/site.ts`](src/data/site.ts): contact details, services, live projects, the lab and roadmap, clients, the process steps and the team.

- To mark a roadmap item or social profile as live, give it an `href`. Anything with `href: null` shows a "Coming soon" badge instead of a link.
- Team and lab images live in `src/assets/images/` as WebP, in two sizes each.
- Each live project shows real screenshots from `src/assets/images/work/`: `<id>-desktop-720/1440.webp` (captured at 1440×900) and `<id>-phone-300/600.webp` (390×844 at 2x). To add a project, add its entry to `projects` in `site.ts` and drop in those four files with the same `id`.

## Check it

```bash
npm run lint
npm run build
npm test            # Playwright: desktop, Android, iPhone (WebKit), iPad and API
npm run test:report # open the last test report
```

The first test run needs the browsers: `npx playwright install chromium webkit`.

The tests cover every section in both themes, 13 screen widths from 320px to 1920px, keyboard and screen-reader basics (axe), reduced motion, and the contact API's validation, spam trap and rate limit. They never send real email.

## Deploy

Vercel builds the site with `npm run build` and serves the API from `api/index.js` (see `vercel.json`).
