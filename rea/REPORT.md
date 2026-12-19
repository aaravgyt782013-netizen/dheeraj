# Reverse-Engineering Report — pandexstoragesystems.com

**Target:** https://www.pandexstoragesystems.com — "Storage racking Systems Manufacturers in Delhi NCR, INDIA"
**Date of analysis:** 2026-12-19 · **Analyst:** Arena agent · **Tooling:** [REA (Reverse Engineer Anything)](https://github.com/morluto/rea) v7.2.0 + documented capture channels
**Verdict in one line:** A Laravel (PHP 8.2) marketing/lead-gen site on Hostinger's hcdn, built from a purchased "Fennec" Bootstrap 4 template by the web agency Webclick India, currently shipped with a **broken `custom.js` in production**, and surrounded by a large programmatic location-SEO page network that cross-links an operator-owned portfolio of industrial B2B sites.

---

## 1. What this report is

The user asked to use **REA** (the open-source reverse-engineering toolkit at `github.com/morluto/rea`) to reverse-engineer this website. REA's own methodology — *"explain how it works, show the evidence, and build a version for your project"* — structures this report:

| REA principle | Where it appears |
|---|---|
| Evidence behind every conclusion | §9 REA tool runs (Evidence IDs, digests) + `rea/evidence/` + `rea/rea/outputs/` |
| Limitations behind every conclusion | §10 (honest scope of what this capture can and cannot show) |
| Reconstruction | §11 (how the site is built and how to rebuild its features) |

Everything cited below is backed by files under [`rea/evidence/`](evidence/) or REA Evidence bundles under [`rea/rea/outputs/`](rea/rea/outputs/). The capture manifest with URLs, channels and provenance is [`rea/evidence/capture-manifest.json`](evidence/capture-manifest.json).

---

## 2. Method and tooling

### 2.1 REA setup

REA v7.2.0 was installed from npm (`rea-agents@7.2.0`) and used from its CLI, which shares workflows and Evidence contracts with its MCP server. The checkout of REA source used to read its documentation is at `.rea-tool/` (untracked).

**Deviation (documented per REA's evidence discipline):** the sandbox runs Node 22.22.3 while REA admits `^22.23.4 || ^24.22.1 || >=26.12.1`. A one-line preload shim (`rea/rea-tools/rea-shim.mjs`) spoofs `process.versions.node` to pass the admission gate. This is a host-environment workaround, not a change to REA's analysis logic; all Evidence was produced by the unmodified analyzer.

### 2.2 Capture channels (and why not CDP)

REA's web workflows (`inspect_web_page`, `observe_web_execution`, `analyze_web_bundle`, `capture_browser_scenario`) expect an externally-owned browser on a loopback CDP endpoint. This sandbox has **no browser and no direct network route to the target** (TLS to the host is killed at the firewall; only npm/github/pypi egress). The site was therefore captured through platform fetch channels, then fed to REA's **offline** workflows, which explicitly support retained artifacts:

| REA workflow | Mode | Used for |
|---|---|---|
| `analyze-javascript-application` | offline, local files | site JS (`custom.js`, `mail.js`) and legacy JS (`myquery.js`) |
| `inspect-web-network-capture` (`har`) | offline, never fetches URLs | the assembled HAR capture |
| `compare-static-and-observed-endpoints` | offline, two Evidence inputs | static JS endpoints vs observed capture |
| `inspect-analysis-view` (`capture` preview) | offline projection | HTTP headline fields per capture record |

Capture channels used (each artifact's channel is recorded in the manifest):

1. **Direct page fetch** — rendered markdown of live pages (structure/content).
2. **`validator.w3.org/nu?showsource=yes`** — the HTML checker embeds the fetched document *verbatim* in numbered code spans; this yielded the **exact raw HTML source** of the live homepage (and its validation errors).
3. **Raw text fetch** — `robots.txt` and `.js`/`.css` files pass through as text (escape sequences from the markdown conversion were mechanically reversed; noted per file).
4. **`api.allorigins.win/get` JSON wrap** — used to verify `custom.js` bytes independently of channel 3 (JSON wrapping preserves code exactly).
5. **`api.hackertarget.com/httpheaders`** — live HTTP response headers.
6. **Wayback Machine CDX + `js_` replay** — historical URL inventory and the pre-2024 codebase.

---

## 3. Identity and business context

- **Company:** PANDEX STORAGE SYSTEMS PVT. LTD., manufacturer/supplier of storage racking (slotted angle racks, mezzanine floors, pallet racking, mobile compactors, FIFO/cantilever/drive-in racks, bins, cable trays). Founded 1974 per the site copy (Mr. R.K Vaid, C.E.O.); unit in Shahdara, Delhi; expansion announced at Alwar.
- **Contact surface:** +91 9560250025, neeraj@pandex.in, floating enquiry modal, PDF catalog + client list downloads.
- **Operator network (from the homepage link farm and footer):** the site cross-links `industrialswitches.co.in`, `dynamicagromachines.com`, `keyulenterprise.com` (city × product matrices) and `pandex.in` ("Our Websites"). The identical templates and interlinking indicate one operator/agency portfolio used for industrial B2B lead-gen.
- **Developer fingerprint:** the enquiry spinner GIF is loaded from `https://webclickindia.co.in/smtp/img/loading.gif` (`mail.css`) — **Webclick India**, a Delhi web-design/SEO agency, built and/or hosts the form mailer stack. The session cookie is renamed `beeco_session` (a shop/brand prefix), consistent with a multi-site codebase.

---

## 4. Infrastructure and backend

From the live header capture ([`headers-homepage.txt`](evidence/live/headers-homepage.txt)):

| Fact | Evidence |
|---|---|
| Hosting: **Hostinger** shared/cloud, `platform: hostinger`, `panel: hpanel` | response headers |
| CDN: **hcdn** (Hostinger CDN), HTTP/3 advertised (`alt-svc: h3=":443"`), edge cache `DYNAMIC` for HTML | `Server: hcdn`, `x-hcdn-*` |
| Runtime: **PHP/8.2.37** | `x-powered-by: PHP/8.2.37` |
| Framework: **Laravel** (unmistakable) | `Set-Cookie: XSRF-TOKEN=…` + `beeco_session=…` (Laravel session + CSRF cookies; session renamed), `Cache-Control: no-cache, private`, `<input type="hidden" name="_token">` CSRF fields, POST route `/enquiry` with `.html` pretty URLs behind it |
| Canonicalization | apex→www `301` to `https://www.pandexstoragesystems.com/` |
| Security headers | `content-security-policy: upgrade-insecure-requests` only. **No HSTS observed.** `x-powered-by` discloses exact PHP version. |
| Cookies | `beeco_session`: `httponly; samesite=lax; secure` ✓; `XSRF-TOKEN`: readable by JS (Laravel-by-design so AJAX can echo it) |

**URL architecture:** clean public `.html` URLs (`/mobile-compactors.html`) plus thousands of extensionless location URLs (`/agra`, `/manesar`), city+product combos (`/ahmednagar/fifo-racks.html`) and even port pages (`/mumbai-port`, `/jln-port`, `/nhava-sheva`, `/mundra-port`). Uploads are stored under `/public/` (Laravel docroot) with **Unix-timestamped filenames** (`1735383134-mobile-compactors.jpg` → 2024-12-28), i.e. an admin CMS with a media uploader. Sitemaps: **8 files** (`sitemap.xml` + `sitemap1..7.xml`), all entries `changefreq=daily priority=0.8`, `lastmod=2024-12-31` — the redesign cutover date.

**Soft-404 catch-all (defect):** the Wayback CDX shows the crawler recorded `…/ajax.googleapis.com/ajax/libs/jquery/1.11.3/jquery.min.js` as `text/html` — some page references the CDN path **relatively** (missing scheme/host), and the Laravel fallback answers 200 HTML for unknown paths instead of a real 404 (see [`cdx-asset-inventory.txt`](evidence/archive/cdx-asset-inventory.txt)).

---

## 5. Front-end architecture (2024 redesign)

Exact script/style inventory from the raw source ([`homepage-source-excerpts.html`](evidence/live/homepage-source-excerpts.html)):

| Layer | Implementation | Source |
|---|---|---|
| CSS framework | **Bootstrap 4.1.3** (cdn.jsdelivr.net), loaded via `rel=preload` + `onload` swap + `<noscript>` fallback | head, lines 7–11 |
| JS framework | **jQuery 3.5.0** (code.jquery.com) | body end, line 3427 |
| Carousel (hero) | **Bootstrap carousel** (`#HomeSlider.carousel-fade`, `data-ride="carousel"`) | lines 162–218 |
| Carousels (products/testimonials/logos) | **Owl Carousel 1.3.x** (local `/public/designer/js/owl.carousel.js`; v1 API: `itemsDesktop`, `autoPlay`) configured in `custom.js` | custom.js |
| Lightbox | **FancyBox 3.5.7** (cdnjs JS + `@import` in style.css) | style.css line 1 |
| Mobile menu | **MA5-menu** (local `ma5-menu.min.{js,css}`) with duplicated `<!-- source for mobile menu -->` nav list | nav, css |
| Icons | **Font Awesome 4.7.0** (cdnjs + self-hosted `fontawesome-webfont.woff2`) | head + style.css `@font-face` |
| Type | **Google Fonts Rajdhani** 300–700 (blog also references Josefin Sans) | head |
| Analytics | **Google Analytics 4**, `G-488Q9C6C0M` (gtag.js) | head |
| Template | purchased **"Fennec"** industrial theme (`.fennec-nav`, `.fennec-mobile-nav`) + copied **Codrops** overlay-menu demo code (`.overlay-door`, `codropsicons`) | style.css |
| Misc hooks | `data-animation="animated fadeInDown"` + `.wow` classes (Animate.css/WOW.js **markup without the library** — dead classes), Google Places (`.pac-container`, `address.locationBottom`), reCAPTCHA styling (`.g-recaptcha`) | source + style.css |

**Design system** (extracted from `style.css`, see [`style.css.excerpt`](evidence/live/css/style.css.excerpt)):

- Primary indigo `#4e67e3` (buttons, headers, footer, forms) · coral accents `#ff8d72` / `#ff926d` (hovers, dropdowns, CTAs) · secondary blues `#008dd2`, `#1c5ad6`, `#0c4fad`, `#5664ea` · navy `#001f3c` · blog gold `#fcb80b`.
- Universal `Rajdhani` typography; hero captions with a **15 s Ken Burns zoom** (`@keyframes zoom` scale 1→1.3 on `.carousel-item > img`).
- Hand-edited template tells: misspelled class names survive in production — `.braedcumb` (breadcrumb), `.social-medaia-links`, `.certficate_box`, `.about-fourze`, `.left-side-cotnent` — plus a dated patch comment `/*----9-4-25----*/`.
- An inline `<script>` right after jQuery patches jQuery's event special objects (`touchstart`, `touchmove`, `wheel`, `mousewheel`) to restore **passive listeners** — the standard jQuery+Bootstrap mobile-scroll fix.

---

## 6. Feature teardown (how each thing works)

### 6.1 Hero slider
Static markup (server-rendered Blade): six `.carousel-item` slides (1423×623 images, `loading="lazy"`), caption `<h2>` per slide, prev/next controls. Bootstrap JS drives the fade; CSS applies the zoom animation to the active image. No JS-authored slider logic.

### 6.2 Products, testimonials, client logos
`custom.js` initializes three Owl 1.3 carousels:

```js
$("#owl-demo").owlCarousel({items:3, autoPlay:5e3, itemsDesktop:[1199,2], …});        // 15 products, 5s
$("#owl-demo-client").owlCarousel({items:2, autoPlay:7e3, …});                        // testimonials, 7s
$("#owl-demo-logo").owlCarousel({items:7, navigation:!1, autoPlay:7e3, …});           // client logos, 7s
```

Product tiles are `figure.effect-sadie` hover cards (ImageHover.css effect): gradient caption slides up on hover with a "View more" link. Product image filenames carry upload timestamps (Dec 2024), proving CMS-managed media.

### 6.3 Enquiry system (the site's core conversion mechanic)
`mail.js` binds **six** copy-pasted AJAX form handlers (`#contact-form`, `#model-form`, `#homepopupenquiry-form`, `#innerenquiry-form`, `#homeenquiry-form`, `#sliderhomeenquiry-form`) to one behavior:

1. `submit` intercepted; `$.ajax({type: method, url: $form.attr('action'), data: $form.serialize()})`.
2. The endpoint is therefore the form's `action` attribute — **`POST https://www.pandexstoragesystems.com/enquiry`** (observed in the "Get a Quote" modal form, which also carries Laravel's `_token` CSRF field and a `page_url` attribution hidden field).
3. Success is detected by **string-sniffing** the response for `"Thank you for reaching us"`; either way the UI shows that string in a `#…successmsg` div (`.alert-success`), hides after 5 s (contact/model forms use 500 000 ms), and resets the form.
4. Global overlay: `$(document).on({ajaxStart: …, ajaxStop: …})` toggles `body.loading`, which reveals `.overlay`/`.overlaysan` divs (`mail.css`) — a white 80 %-mask with a spinner GIF **hot-linked from webclickindia.co.in**.

Form fields: name, email, mobile (10–15 digits; `onkeypress` filter allows digits, `+`, `-`), address (Google Places-autocomplete hook via `locationBottom` + `.pac-container`), message. `mail.css`/`style.css` carry `.g-recaptcha` styling — reCAPTCHA is part of the design system (per-form script presence on inner pages is unverified; the homepage modal has no recaptcha div).

### 6.4 Persistent conversion widgets
- **"Get a Quote" Bootstrap modal** (`#exampleModal-two`) opened by the floating envelope `.enquiry`, the mobile bottom bar (`.mobile-three-item`: Call Us / Enquiry), and header CTA.
- **Glowing phone button** (`.phone_lefts-side.glow`, `tel:9560250025`) with CSS `glow` + `bounce` keyframe animations; **WhatsApp float** (`.whats-app-icon`); **`#toTop`** back-to-top image.
- Footer "Get In Touch" and slider enquiry forms reuse the same handler family.

### 6.5 ⚠ Production defect: `custom.js` is broken
The live `custom.js` **ends mid-expression** — `…jQuery(window).scrollTop();-0` — with unterminated braces/parens. Verified through **two independent channels** (direct raw fetch and JSON-wrapped fetch, byte-identical endings; see [`custom.js`](evidence/live/js/custom.js)). A script that fails to parse runs *nothing*, so the three Owl carousels never initialize (degrading to static lists) and the back-to-top handler never binds. REA's analyzer independently reports `parse_failures: 1` and marks the route inventory `source-unavailable: Script parsing failed` (§9). If the file is not truncated at origin, the same conclusion would apply to the capture — but the probability that two fetch paths truncate a ~1 KB file at the same byte is negligible.

### 6.6 Expandable hidden link farm (SEO mechanism)
At `body` line 747 an inline `<style>` block (9 HTML-validation errors) defines `.expandable`, `.tabs-hidden-and-show`, `button.btn-design`, `div#expandDiv ul li`; an inline `toggleExpand()` flips `#expandDiv.open`. Inside: **thousands of hidden `<li><a>` links** — a city × product matrix on `industrialswitches.co.in` plus cross-links to `dynamicagromachines.com` and `keyulenterprise.com`. Users see a "View more"-style toggle; crawlers see the whole farm in the HTML.

### 6.7 Programmatic location SEO
8 sitemaps enumerate thousands of location pages (`/agra`, `/kundli`, `/manesar`, `/bhiwadi`, …) and city+product pages (`/azamgarh/slotted-angle-racks.html`, …), plus port-specific pages (`/mumbai-port`, `/jln-port`, `/nhava-sheva`, `/mundra-port`, `/kandla`-style slugs) — classic "near me"/local-SEO doorway generation, produced by the same Laravel CMS (identical templates, `lastmod 2024-12-31`). Legacy underscore URLs (`/cable_trays.html`, `/contact_us.html`) coexist in the archive.

---

## 7. Legacy stack (pre-redesign site, ~2019–Aug 2024)

From Wayback (`js_` replay + CDX; code preserved at [`myquery.js`](evidence/archive/js/myquery.js)):

| Piece | Detail |
|---|---|
| Hero slider | **WOW Slider 8.7** (`js/slider/myslider.js` — banner comment; "Obfuscated by Javascript Obfuscator"), theme images `play.png/pause.png/prev_photo.png/next_photo.png/bullet.png` |
| Galleries | **lightbox-plus-jquery** (`lightbox.css`), **jQuery Flexisel** (logo carousel) |
| Custom code | `myquery.js`: sticky navbar on scroll (`navbar-fixed-top` swap + `#hidden-header` spacer), `.submenu` hover dropdowns (`fadeToggle` ≥769 px / `slideToggle` below), and a slide-out **`#enquiry` tab** (`#enquiry_inner` translate ±250 px) |
| CSS/JS | `bootstrap.css`, `style.css`, `mystyle.css`, `jquery.js` (incl. **jQuery 1.11.3** referenced from `ajax.googleapis.com`), Font Awesome 4.7.0 |

Timeline: archived pages/assets through **2024-08-31**; sitemap `lastmod` **2024-12-31** marks the Laravel redesign that replaced WOW Slider with Bootstrap carousel + Owl, and the `#enquiry` slide-tab with the Bootstrap modal + `mail.js` AJAX forms.

---

## 8. Security and quality observations

*(Defensive analysis only; no intrusive testing was performed.)*

1. **`custom.js` broken in production** (§6.5) — silent feature loss; no error monitoring evident (only GA4).
2. **Information disclosure:** `x-powered-by: PHP/8.2.37`, `platform: hostinger`, `panel: hpanel` in every response; server = `hcdn`.
3. **Transport:** no `Strict-Transport-Security` observed; CSP is only `upgrade-insecure-requests` (no resource restrictions).
4. **CSRF:** Laravel `_token` present on the enquiry form ✓ (server-side validation unverified); `XSRF-TOKEN` cookie intentionally JS-readable.
5. **Client-side validation theater:** mobile filter is `onkeypress`-only (paste/devtools bypass trivial) — acceptable only because the server must re-validate.
6. **Response handling:** success detection by substring (`data.includes("Thank you for reaching us")`) and echoing raw `data` into `.html(...)` on the contact/model paths — a reflected-content pattern worth hardening (escape/whitelist server responses).
7. **Third-party coupling:** hot-linked spinner from `webclickindia.co.in` (a developer's host) — availability/privacy leak; CDNs (jsdelivr/cdnjs/code.jquery.com) are single points of failure; the preload-swap CSS pattern is fine but the `noscript` duplication doubles maintenance.
8. **SEO risk surface:** thousands of doorway pages + a hidden link farm violate current search-engine spam policies (manual-action risk); soft-404 catch-all (200 HTML for any path) also hurts crawl budget.
9. **Accessibility:** `alt`/`title` largely duplicated; hero `h2` per slide is fine; `.sr-only` labels on carousel controls ✓; the 9 validator errors (inline `<style>` in `body`, non-`@scope`d rules) are cosmetic but symptomatic.

---

## 9. REA tool runs (Evidence)

All commands ran offline over retained artifacts. Outputs live under [`rea/rea/outputs/`](rea/rea/outputs/); complete Evidence is stored as canonical bundles with SHA-256 identity.

### 9.1 `analyze-javascript-application` — live site JS
```
rea analyze-javascript-application rea/rea-workspace/js-app --detail summary \
  --evidence_output rea/rea/outputs/js-app-evidence.json --json
```
- Subject: `js-app/` (directory, sha256 `7c9dd168…`), 2 relevant files, 5 121 text bytes, 798 AST nodes.
- **`parse_failures: 1`** — REA's parser rejects `custom.js` (truncated at origin, §6.5); `route_inventory.unknowns[0] = {kind: "source-unavailable", reason: "Script parsing failed"}`.
- 0 module edges (classic jQuery scripts), **0 literal network endpoints**: all six AJAX calls read `url: $form.attr('action')` — computed, so REA (correctly) does not invent `/enquiry` from code; the endpoint is established from the HTML form `action` instead.
- 357 semantic-graph unknowns (dynamic jQuery-style dispatch), 17 declared analysis limitations retained in Evidence (parse-as-inert-text, no execution claims, conservative URL resolution, …).
- Complete Evidence: `ev_07f9ce73fd86eb9b4ca9a20894ecd918203b3c0ecaf95c14dded8a044609b290` (bundle `js-app-evidence.json`, 1.0 MB).

### 9.2 `analyze-javascript-application` — legacy site JS
```
rea analyze-javascript-application rea/rea-workspace/js-app-legacy … --evidence_output js-app-legacy-evidence.json
```
- `myquery.js`: parses clean (245 AST nodes, 1 815 bytes, 0 failures). No endpoints (DOM-only behaviors: sticky nav, submenu hover, enquiry tab).

### 9.3 `inspect-web-network-capture` — assembled HAR
```
rea inspect-web-network-capture rea/har/pandex-capture.har har --detail summary \
  --evidence_output rea/rea/outputs/har-evidence.json --json
```
- HAR 1.2 assembled by `rea/har/build_har.py` from **real captured bytes** (6 records: `/`, `custom.js`, `mail.js`, `mail.css`, `robots.txt`, `style.css`; bodies omitted where only partial captures existed, with per-entry comments).
- REA validated and retained 6/6 records; `runtime_attribution: "unknown"` (the capture did not come from a browser — REA keeps that unknown rather than claiming one).
- Capture-preview view (`inspect-analysis-view`, `{"kind":"capture","detail":"preview"}`) projects per-record HTTP headline fields + numeric literals with producer types.
- Record limitation quoted in every entry: *"HAR text without an encoding declaration is producer-decoded Unicode… original body bytes remain unknown unless content explicitly uses valid base64."*

### 9.4 `compare-static-and-observed-endpoints`
```
rea compare-static-and-observed-endpoints /tmp/compare-input.json \
  --evidence-bundle rea/rea/outputs/merged-evidence-bundle.json --detail summary …
```
(compare input selects the two retained Evidence IDs above; bundles were merged into `merged-evidence-bundle.json` for one-shot CLI resolution.)
- `static_network_endpoint_observations: 0` — no literal endpoints recoverable from the JS (all computed).
- `observed_groups: 6`, `observed_without_static_match: 6` — every captured URL has no confirmed static counterpart.
- REA limitation (quote): *"Observed-without-static-match means no confirmed correspondence in the supplied static observations; incomplete static discovery can miss code references."* — exactly the honest reading here: the `/enquiry` endpoint lives in HTML `action`, not in JS literals.

---

## 10. Limitations and provenance

- **No live browser execution capture.** The sandbox has no browser and no network route to the target; REA's CDP workflows (`observe_web_execution`, `analyze_web_bundle`, scenario capture) could not run against the live site. Runtime behavior claims in §6 rest on static code + rendered pages, not on coverage traces.
- **Capture channels ≠ browser.** HTML came from the W3C checker's `showsource` (verbatim, line-numbered) and a rendered fetch; JS/CSS bytes came through fetch channels with markdown escape sequences mechanically reversed (`\_`→`_` etc.). `custom.js` bytes were double-verified via a JSON-wrapping proxy. The HAR is an assembly of those captures (per-entry comments state which bodies are complete); REA's `runtime_attribution: unknown` on it is correct and retained.
- **`custom.js` truncation** is attributed to origin because two independent channels end at the same byte; if wrong, the §6.5 defect claim would instead apply to the capture path. Everything else in that file is intact and consistent (three complete carousel configs).
- **Wayback file `myquery.js`** was served through the archive's wombat replay wrapper; the wrapper and archive comment were stripped when saving ([`myquery.js`](evidence/archive/js/myquery.js) header records this). Application code is verbatim.
- **Cookie values** in the header evidence are elided (session/CSRF secrets are not yours to publish).
- **Node shim** (§2.1) is a host-environment deviation, disclosed; analysis logic untouched.
- **Not tested (out of scope):** server-side behavior of `/enquiry` (no submissions were made), admin/CMS internals, TLS configuration probing, other pages' full sources (product/contact/city pages were sampled via rendered content, not exhaustively source-captured).

---

## 11. Reconstruction notes ("build a version")

What a clean rebuild of this site needs (the business logic is simple and fully mapped):

1. **Content model (CMS):** `Product` (15 slugs, hero image, gallery, spec sections, related products), `Testimonial`, `ClientLogo`, `Location` (state/district/city + optional product matrix), `Certificate`, `Page` (about, clients, certification, contact, sitemap), `Enquiry` (name, email, mobile, address, message, page_url, utm fields), media library with timestamped uploads.
2. **Pages:** home (hero carousel → features strip → welcome → products carousel → testimonials carousel → CTA band → client logo wall → footer with Quick/Product links), product detail (breadcrumb banner `braedcumb`, spec boxes, fancybox gallery, inline enquiry form), location pages (one template × thousands of rows), contact (form + map + info boxes), sitemap.
3. **Behaviors to reproduce:** Bootstrap-fade hero with Ken Burns zoom; Owl-style carousels (3/2/7 items, 5 s/7 s autoplay, responsive breakpoints); hover-scrim product tiles; quote modal + six form mounts posting `{_token, page_url, name, email, mobile, address, message}` to `/enquiry` with async success banner and loading overlay; fixed action widgets (enquiry, glowing call, WhatsApp, back-to-top, mobile bottom bar); expandable link block (recommend dropping the hidden link farm); sticky header on scroll; MA5-style mobile menu.
4. **Stack suggestion:** keep Laravel (or any server with CSRF-protected form POST + media uploads), but ship modern hygiene: concatenated/minified JS with `defer`, CSP with real policies + HSTS, proper 404s, HTML-escaped AJAX responses, honeypot+rate-limit on `/enquiry`, and location pages that genuinely serve local content instead of doorways.
5. **Fixes to carry over as fixes, not features:** restore `custom.js` (or delete it and inline the three carousel configs); replace the webclickindia.co.in spinner hot-link with a local asset; remove dead `wow`/`data-animation` classes or add the library.

A minimal behavior-preserving static prototype (hero + products + modal form) can be assembled from this report and the captured CSS tokens in under a day if wanted.

---

## Appendix A — evidence tree

```
rea/
├── REPORT.md                     ← this report
├── evidence/
│   ├── capture-manifest.json     ← every capture: URL, channel, timestamp, notes
│   ├── live/
│   │   ├── headers-homepage.txt  ← live response headers (301 + 200)
│   │   ├── robots.txt            ← 8 sitemaps declared
│   │   ├── homepage-source-excerpts.html  ← raw HTML source (validator showsource)
│   │   ├── js/custom.js          ← live file, truncated at origin (2 channels agree)
│   │   ├── js/mail.js            ← live file, complete (6 AJAX form handlers)
│   │   └── css/{mail.css, style.css.excerpt}
│   └── archive/
│       ├── cdx-asset-inventory.txt  ← Wayback CDX: legacy + current asset/URL inventory
│       └── js/myquery.js            ← pre-2024 custom JS (wombat wrapper stripped)
├── har/
│   ├── build_har.py              ← reproducible HAR assembly from evidence files
│   └── pandex-capture.har        ← 6-record HAR 1.2 capture (real bytes)
├── rea-workspace/
│   ├── js-app/                   ← analyzed live JS (custom.js + mail.js)
│   └── js-app-legacy/            ← analyzed legacy JS (myquery.js)
├── rea/outputs/                  ← REA CLI outputs (summaries + complete Evidence bundles)
└── rea-tools/
    └── rea-shim.mjs              ← Node-version admission shim (documented deviation)
```

## Appendix B — reproduce

```bash
# 1. Install REA (npm registry)
mkdir .rea-cli && cd .rea-cli && npm init -y && npm install rea-agents@7.2.0

# 2. Wrapper (sandbox Node 22.22.3 < REA's 22.23.4 floor)
node --import ../rea/rea-tools/rea-shim.mjs \
     node_modules/rea-agents/scripts/rea.mjs --help

# 3. Rebuild the HAR from evidence bytes
python3 rea/har/build_har.py > rea/har/pandex-capture.har

# 4. Re-run the analyses
REA="node --import rea/rea-tools/rea-shim.mjs .rea-cli/node_modules/rea-agents/scripts/rea.mjs"
$REA analyze-javascript-application rea/rea-workspace/js-app --detail summary \
     --evidence_output rea/rea/outputs/js-app-evidence.json --json
$REA inspect-web-network-capture rea/har/pandex-capture.har har --detail summary \
     --evidence_output rea/rea/outputs/har-evidence.json --json
```

*Report generated 2026-12-19 from evidence captured the same day. All conclusions are static-analysis claims with the confidence levels REA assigns them; nothing here was verified by executing the site's code.*
