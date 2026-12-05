# idea² — Idea Square

Managed media & design services platform. Bilingual (Arabic RTL / English LTR), dark-blue + neon-green design, animated with Framer Motion, deployed on Cloudflare Workers at **https://idea-square.com**.

## Stack
- Vite + React 18 + React Router
- Tailwind CSS v3 (design tokens in `tailwind.config.js`, component classes in `src/index.css`)
- Framer Motion (page transitions, stagger reveals, sliding pills, count-ups, confetti)
- Cloudflare Workers static assets with SPA fallback (`wrangler.jsonc`)

## Commands
```bash
npm install
npm run dev        # http://localhost:5173
npm run preview    # build + run on the local Workers runtime (http://127.0.0.1:8787)
npx wrangler login # once
npm run deploy     # build + deploy to Cloudflare (idea-square.com)
```

## Connecting idea-square.com (one time)
1. Cloudflare dashboard → **Add a domain** → `idea-square.com` (Free plan is fine).
2. At the registrar where you bought the domain, replace the nameservers with the two Cloudflare gives you. Wait until the zone shows **Active**.
3. Run `npm run deploy`. The `routes` in `wrangler.jsonc` attach the Worker to `idea-square.com` and `www.idea-square.com`; Cloudflare creates DNS + SSL automatically.

If the domain isn't active on Cloudflare yet, deploy will fail on the routes step — remove the `routes` block temporarily to deploy to the free `*.workers.dev` URL.

## Languages
| URL | Language |
|---|---|
| `/` | Redirects to the saved choice, else browser language (default Arabic) |
| `/ar/...` | Arabic, RTL |
| `/en/...` | English, LTR |

Routes under each language: `/`, `/brief`, `/project`, `/designer`, `/designer/wallet`, `/designer/join`.

- All text: `src/i18n/ar.js` and `src/i18n/en.js` (same keys in both).
- Prices, ids, icons, colors: `src/data/content.js`.
- To add a language: add `src/i18n/xx.js`, register it in `LANGS`/`DICTS` in `src/i18n/I18nProvider.jsx`.

## Structure
```
src/
  i18n/            I18nProvider (lang from URL, t(), money(), dir), ar.js, en.js
  store/           AppStore: all state + actions (stores ids, not display text)
  data/content.js  language-independent data
  components/      Header, Footer, Toasts, modals, ui.jsx (Logo, Page, CountUp, SpotlightCard, Modal, Confetti, ScrollProgress)
  views/client/    ClientHome, SmartBrief, ProjectRoom
  views/designer/  JobBoard, Wallet, Onboarding
public/            favicon, robots.txt, sitemap.xml, _headers
```
