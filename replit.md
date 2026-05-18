# Personal Site (KSR)

A static multi-page personal site (essays, projects, sandbox) built with vanilla HTML/CSS/JS and bundled by Vite.

## Stack
- Node.js 20
- Vite 5 (MPA mode)
- Vanilla HTML/CSS/JS — no framework

## Project Layout
- `index.html`, `about.html`, `work.html`, `blog.html`, `contact.html`, `sandbox.html` — page entries
- `post.html`, `project.html` — templates fanned out to `/blog/<slug>/` and `/work/<slug>/` at build time
- `data/` — ESM data modules (`blogs.js`, `projects.js`)
- `css/`, `js/`, `public/` — assets
- `vite.config.js` — defines clean-URLs plugin (dev rewrite + build-time fan-out) and per-page Rollup inputs

## Replit Setup
- Workflow `Start application` runs `PORT=5000 npm run dev` on port 5000 (webview).
- Vite config binds `0.0.0.0` and sets `allowedHosts: true` so the proxied preview iframe works.
- Deployment: static target, build = `npm run build`, public dir = `dist`.

## Scripts
- `npm run dev` — Vite dev server (requires `PORT` env var)
- `npm run build` — production build to `dist/`
- `npm run serve` — preview built output
