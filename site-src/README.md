# Pandex site rebuild (UI-only upgrade)

Static rebuild of pandexstoragesystems.com with a modern corporate UI.
All text content, pages, product copy, images, links and PDFs are preserved verbatim
from the live site (captured 2026-12-19). Only the visual design changed.

## Structure

- `data.mjs` — canonical content module (source of truth for all pages):
  company/contact data, hero slides, features, testimonials, client logo walls
  (16 industry sections), certificates, 52 service locations, and all 15 product
  pages with verbatim HTML copy + exact gallery filenames.
- `build.mjs` — generates `site/` (22 pages) from `data.mjs`.
- `site/` — generated output (committed for deployment):
  `index.html`, `about-us.html`, `our-products.html`, 15 product pages
  (same filenames as the original), `clients.html`, `certification.html`,
  `contact-us.html`, `sitemap.html`, `assets/app.css`, `assets/app.js`.

## Build

```sh
node site-src/build.mjs
```

## Deployment (Vercel, done 2026-12-19)

- Project: `pandex-storage-systems` (`prj_e9TZQMRAkK2dua6ZZRtya0vL8B01`, team CHAWAL)
- Production URL: **https://pandex-storage-systems.vercel.app/**
- Deployment: `dpl_Gf3dMzpfisNoHUDuqnF4stQFDwwG` (READY, promoted; branch `arena/fceef1c0-dheeraj`)
- Git-connected to `aaravgyt782013-netizen/dheeraj`, root directory `site/`.
- Build settings: framework preset `vite` with `installCommand: echo skip`,
  `buildCommand: echo static`, `outputDirectory: .` (pure static output —
  Vercel's API rejects `framework: null` for a project's first deployment).
- Images/PDFs are hot-linked from the original site's public URLs
  (`pandexstoragesystems.com/public/...`), as on the live site.

## Known functional note (static hosting)

- The original is a Laravel app whose enquiry forms POST to `/enquiry`.
  On static Vercel hosting there is no PHP backend, so the forms (Quick Now
  sidebar, contact form, Quick Enquiry modal) run in demo mode and show the
  success message client-side. Wire the submit handler in `site/assets/app.js`
  to a form endpoint to make them live.
- The hidden external link-farm (SEO spam block at the bottom of every original
  page) is intentionally not reproduced; an own-presence locations section is
  shown instead. Everything else is preserved.
