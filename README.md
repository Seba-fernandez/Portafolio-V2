# JSF® — Portfolio

Personal portfolio of **Juan Sebastián Fernandez**, software engineer based in Córdoba, Argentina.
Brutalist editorial design, kinetic typography and a palette taken from Sanzo Wada's
*A Dictionary of Color Combinations* (No. 166) — built with performance, accessibility and
clear user flows as implementation criteria.

**Live:** https://juansebastianfernandez-dev.vercel.app

---

## Stack

Vanilla **HTML5 · CSS3 · JavaScript ES6+**, with [GSAP](https://gsap.com) + ScrollTrigger
for motion over **native scrolling**. Animation libraries are vendored locally (`js/vendor/`);
Archivo is self-hosted (`fonts/*.woff2`, variable, no Google Fonts request). The paper texture is
pre-rendered WebP tiles (`img/tex/`), not a live SVG filter. No framework and no dependencies: the only build step is
`scripts/build.mjs`, which Vercel runs on every deploy (see Deploy).

## Structure

```
├── index.html              # Semantic markup, one commented block per section
├── data/projects.json      # Single source of truth for every project (ES + EN), in page order
├── scripts/
│   ├── build-projects.mjs  # Writes featured cases, archive rows and modal data into index.html
│   └── build.mjs           # Deploy build: hashed names for css/ and js/, output in dist/
├── css/styles.css          # Tokens, base, components, sections
├── panel/                  # Private admin panel (see below)
├── js/
│   ├── vendor/             # gsap + ScrollTrigger (local, no CDN)
│   ├── fit.js              # Fit-text: display type always fills its container
│   ├── app.js              # Floating nav, theme, ES/EN i18n, contact panel
│   ├── projects.js         # Archive filters, list/grid view, project dialog
│   ├── render-projects.mjs # Shared renderer used by the build script and the panel
│   └── motion.js           # Reveals, hover pan on screenshots; GSAP layer (loaded lazily): scroll, cursor
├── img/p/                  # Project screenshots, desktop + mobile, responsive WebP
└── og-2026-11.png          # 1200×630 social preview (real capture of the site; new name = fresh preview on WhatsApp/LinkedIn)
```

## Private panel (`/panel`)

A small admin page to add, edit, reorder, feature or delete projects and upload their
screenshots — no backend, no extra services.

- **Access:** a GitHub fine-grained token with *Contents: Read and write* on this repo only.
  Anyone else who finds `/panel` just sees a login. The page is never linked from the site and
  is served with `noindex` (meta tag + `X-Robots-Tag` header in `vercel.json`).
  The token lives only in `sessionStorage` (it is gone when the tab closes) and the whole site is
  served with a strict Content-Security-Policy, so no third-party script can run and read it.
  Give the token a short expiration (30 days or less).
- **Screenshots:** upload a desktop capture (1440×900, ideally @2x) and a mobile one (390×844,
  ideally @3x). The browser crops them from the top and generates every WebP size.
- **Save & publish:** one commit with `data/projects.json`, the regenerated `index.html` and the
  new images (images of deleted projects are removed). Vercel deploys it automatically.
  It refuses to save if the projects changed on GitHub since the panel was opened.
- The panel and `scripts/build-projects.mjs` share the same renderer (`js/render-projects.mjs`),
  so editing the JSON by hand and running the script gives exactly the same result.

## Adding or editing a project by hand

1. Edit `data/projects.json`: name, type, origin, focus tags, context, what was solved
   (Spanish and English), stack, links, and `featured: true` to show it as a case study
   (otherwise it goes to "More projects"). The list order is the page order.
2. Add its screenshots to `img/p/` with these names and widths:
   - desktop (16:10, captured at 1440×900 @2x): `<id>-d-480.webp`, `-960`, `-1440`, `-2160`, `-2880`
   - mobile (captured at 390×844 @3x): `<id>-m-390.webp`, `-780`, `-1170`
3. Run `node scripts/build-projects.mjs` and commit. Filter chips and counters update by themselves:
   a type or focus only shows up once at least one project uses it.

## Features

- **Featured cases** — sticky screenshots on desktop (desktop capture + phone overlap), the
  project's real mobile design inside a phone frame on small screens, and a "what I solved" list.
- **More projects** — everything that isn't featured (featured ones never repeat here),
  filterable by website type and focus, in list or grid view. Numbering continues from the
  featured cases. Filtering animates with the View Transitions API where supported. Without JS
  each row is a plain link to the live site.
- **Project dialog** — native `<dialog>` (top layer, focus handling and Esc for free),
  desktop/mobile screenshot switch, previous/next, arrow keys and deep links (`#ver-<id>`).
  High-resolution screenshots are warmed on hover/focus, so the dialog opens sharp.
- **Sharp images without a loading screen** — every screenshot ships at up to 2880 px (desktop)
  and 1170 px (mobile) with `srcset` + `sizes`, explicit dimensions, lazy loading and a
  placeholder colour taken from the image.
- **Floating nav** — theme and language live inside the bar; it hides while scrolling down and
  comes back on scroll up or focus.
- **Dark / light mode** — the Wada combination simply inverts. No flash on load, preference persisted.
- **ES / EN** — UI strings live in `app.js`, project content in `data/projects.json`.
- **Motion with guardrails** — GSAP is downloaded on the first real interaction (scroll, pointer, key), not on load; if it fails the page works fully static.
  `prefers-reduced-motion` disables everything kinetic. Split text keeps an `sr-only` copy.
- **Small interactions** (fine pointer + hover only, all off under `prefers-reduced-motion`):
  the cursor turns into a "View case" pill over featured cases and "Open" over archive rows
  (ES/EN); desktop screenshots zoom to 1.08 and pan up to 3% with the pointer (`translate` on the
  image only). The hero shows live Córdoba time (`Intl`, updates on the minute, paused when the tab is hidden).
- **Contact panel that never dead-ends** — Gmail, Outlook web, local mail app or copy address.

## Design notes

- Typeface: **Archivo** (variable, width + weight axes) by Omnibus-Type — an Argentine foundry.
- Colour: Wada No. 166 — Naples Yellow `#FBE6A0`, Grenadine Pink `#F48067`, Deep Slate Green
  `#112F2C`, plus two mixes of them: peach `#F8B384` and sage `#D1C58B`.
  Text contrast is ≥ 4.5:1 everywhere; grenadine is only used as a fill under slate text (5.5:1).

## Run locally

```bash
npx serve .
```

## Deploy

Push to GitHub and import in [Vercel](https://vercel.com), or `vercel --prod`. Vercel runs
`node scripts/build.mjs` (set in `vercel.json`) and publishes `dist/`. Hashed files are cached
forever; `index.html` is revalidated on every visit. `dist/` is in `.gitignore`: never edit it.
Locally, `npx serve .` still serves the source as it is, with the unhashed names.

**CV.** Edit `cv/es.html` and `cv/en.html`. Once on `main`, the `CV` action regenerates the PDFs with
`node scripts/build-cv.mjs`; it fails if either one runs past a single page.

**Guardrail.** The `Build` GitHub Action runs the same `node scripts/build.mjs` on every pull
request and every push to `main`, and fails if a page points to a file that does not exist.
Upload files that depend on each other (a page and its CSS/JS) in **one commit**, or on a branch
with a PR. On 2026-12-19 five CV files were pushed to `main` one by one: the first commits
linked to `cv.css` and `print.js` before they existed, so those intermediate deploys failed
(the last commit deployed fine and production was never broken).

---

## Professional title — naming rule

The role title is **not** translated literally. Each language uses the term its own market reads correctly:

| Language | Use | Never use |
|---|---|---|
| English | **Software Engineer** | — |
| Spanish | **Desarrollador de Software** | *Ingeniero de Software* |

Why: in English, "Software Engineer" is the standard market term and implies no academic degree.
In Argentina, *Ingeniero* reads as a university degree (Ingeniería en Sistemas), which is not the
case here — so the Spanish side stays on *Desarrollador de Software*.

This applies everywhere the title appears: `<title>`, meta description, `og:` and `twitter:` tags,
the hero (strip, sr-only, intro), the experience blocks, the footer, and the `EN` object in
`js/app.js`. Spanish lives in the DOM of `index.html`; English lives in that `EN` object — change
both or the site goes inconsistent.

Related: the CV files in `cv/` and the LinkedIn profile follow the same rule.

---

<details>
<summary>🇦🇷 Versión en español</summary>

Portfolio personal de Juan Sebastián Fernandez (Córdoba, AR). Diseño editorial brutalist con
tipografía cinética y la combinación Nº 166 del diccionario de color de Sanzo Wada, en
HTML/CSS/JS vanilla + GSAP, sin dependencias. Vercel corre `node scripts/build.mjs` al publicar (nombres con hash y caché).

**Baranda.** La acción `Build` de GitHub corre ese mismo build en cada PR y en cada push a `main`,
y falla si una página apunta a un archivo que no existe. Los archivos que dependen entre sí (una
página y su CSS o JS) se suben en un solo commit, o en una rama con PR: el 19 de diciembre los
5 archivos del CV se subieron a `main` de a uno y los deploys intermedios fallaron (el último
salió bien y producción nunca se rompió).

**CV.** Se edita `cv/es.html` y `cv/en.html`. Al llegar a `main`, la acción `CV` regenera los PDF con
`node scripts/build-cv.mjs`; falla si alguno pasa de una página.

**Sumar un proyecto:** desde el panel privado en `/panel` (token de GitHub con permiso de
escritura solo sobre este repo), o a mano: editar `data/projects.json`, agregar las capturas en
`img/p/` y correr `node scripts/build-projects.mjs`.

</details>

---

Designed & developed by **Juan Sebastián Fernandez** · [LinkedIn](https://www.linkedin.com/in/juansebastian-fernandez/) · [GitHub](https://github.com/Seba-fernandez)
