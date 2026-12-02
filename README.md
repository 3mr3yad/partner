# فريم | Frame — React + Cloudflare Workers

React port of `../code_artifact.html` with the same design and animations: Tailwind palette, Cairo font, FontAwesome, the waveform, watermark fade and toasts.

## Stack
- **Vite + React 18**, **React Router** (real URLs per view)
- **Tailwind CSS v3**, the same engine as the original CDN build, so classes render identically
- **Cloudflare Workers static assets** with an SPA fallback (`wrangler.jsonc`)

## Commands
```bash
npm install
npm run dev       # local dev with hot reload  -> http://localhost:5173
npm run preview   # build + run on the local Workers runtime -> http://127.0.0.1:8787
npx wrangler login   # once
npm run deploy    # build + deploy to Cloudflare
```

## Routes
| URL | View |
|---|---|
| `/` | Client home and packages |
| `/brief` | Smart Brief wizard (4 steps) |
| `/project` | Project room (draft, revisions, chat) |
| `/designer` | Job board |
| `/designer/wallet` | Wallet and earnings |
| `/designer/join` | Provider onboarding |

## Structure
```
src/
  store/AppStore.jsx   all app state and actions (brief, project, designer, toasts)
  data/content.js      static content (services, packages, jobs, moods...)
  components/          Header, Footer, ToastContainer, RatingModal, WithdrawModal
  views/client/        ClientHome, SmartBrief, ProjectRoom
  views/designer/      JobBoard, Wallet, Onboarding
  index.css            watermark + waveform keyframes (copied from the original)
public/_headers        long cache for /assets/*, security headers
```
