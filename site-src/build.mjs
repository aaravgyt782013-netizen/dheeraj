/* Pandex site builder — generates the static site/ directory from data.mjs.
   UI-only rebuild: all copy, pages, links, PDFs and images preserved verbatim. */
import {
  SITE, HERO, FEATURES, PRODUCTS, TESTIMONIALS, CLIENT_LOGOS, CLIENT_NAMES, CLIENT_SECTIONS,
  LOCATIONS, WELCOME, ABOUT, CTA_TEXT, AWARD_TEXT, CERTS
} from "./data.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "site");
const IMG = SITE.img;
const PROD = SITE.prod;
const GAL = SITE.gal;

mkdirSync(join(OUT, "assets"), { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const telHref = (n) => "tel:" + n.replace(/[^0-9+]/g, "");

function page(title, desc, body, active = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/app.css">
</head>
<body>
<div class="scroll-progress"></div>
${topbar()}
${header(active)}
${body}
${footer()}
${floatWidgets()}
${quoteModal()}
<script src="assets/app.js"></script>
</body>
</html>`;
}

function topbar() {
  return `<!-- top bar -->
<div class="topbar">
  <div class="container">
    <div class="topbar-left">
      <a href="${telHref(SITE.phone)}"><i>📞</i> ${esc(SITE.phone)}</a>
      <a href="mailto:${esc(SITE.email)}"><i>✉</i> ${esc(SITE.email)}</a>
    </div>
    <div class="topbar-right">
      <a class="pill" href="contact-us.html">Get In Touch</a>
      <a class="pill" href="${esc(SITE.catalog)}">Download Catalog</a>
      <a class="pill" href="${esc(SITE.clientPdf)}">Download Client List</a>
    </div>
  </div>
</div>`;
}

function header(active) {
  const productLinks = PRODUCTS.map((p) => `<a href="${p.file}">${esc(p.name)}</a>`).join("\n        ");
  return `<!-- header -->
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="index.html">
      <img src="${IMG}/logo.png" alt="Pandex Storage Systems logo">
      <span class="brand-name">Pandex Storage Systems<small>Since 1974</small></span>
    </a>
    <nav class="main-nav">
      <a href="index.html" class="${active === "home" ? "active" : ""}">Home</a>
      <a href="about-us.html" class="${active === "about" ? "active" : ""}">About Us</a>
      <div class="nav-drop">
        <button class="${active === "products" ? "active" : ""}">Products ▾</button>
        <div class="nav-drop-menu">
        ${productLinks}
        </div>
      </div>
      <a href="our-products.html" class="${active === "all-products" ? "active" : ""}">Our Products</a>
      <a href="clients.html" class="${active === "clients" ? "active" : ""}">Clients</a>
      <a href="certification.html" class="${active === "certification" ? "active" : ""}">Certification</a>
      <a href="contact-us.html" class="${active === "contact" ? "active" : ""}">Contact Us</a>
    </nav>
    <div class="header-cta">
      <a class="btn btn-primary" href="contact-us.html">Get In Touch</a>
      <button class="burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-nav">
  <div class="panel">
    <button class="mclose" style="float:right;border:0;background:none;font-size:26px;cursor:pointer">×</button>
    <a href="index.html">Home</a>
    <a href="about-us.html">About Us</a>
    <a href="our-products.html">Our Products</a>
    <div class="sub">${PRODUCTS.map((p) => `<a href="${p.file}">${esc(p.name)}</a>`).join("")}</div>
    <a href="clients.html">Clients</a>
    <a href="certification.html">Certification</a>
    <a href="contact-us.html">Contact Us</a>
    <a href="sitemap.html">Sitemap</a>
  </div>
</div>`;
}

function footer() {
  const quickLinks = [["index.html", "Home"], ["about-us.html", "About Us"], ["our-products.html", "Our Products"],
    ["clients.html", "Clients"], ["certification.html", "Certification"], ["contact-us.html", "Contact Us"], ["sitemap.html", "Sitemap"]]
    .map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("\n          ");
  const productLinks = PRODUCTS.slice(0, 7).map((p) => `<li><a href="${p.file}">${esc(p.name)}</a></li>`).join("\n          ");
  return `<!-- footer -->
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-about">
        <h4>Pandex Storage Systems</h4>
        <p>Pandex Storage Systems Pvt. Ltd. is a leading manufacturer, supplier, and exporter of industrial storage solutions. With decades of expertise, we deliver high-quality storage systems tailored to diverse industry needs.</p>
      </div>
      <div>
        <h4>Quick Links</h4>
        <ul>
          ${quickLinks}
        </ul>
      </div>
      <div>
        <h4>Our Products</h4>
        <ul>
          ${productLinks}
          <li><a href="our-products.html">View All Products →</a></li>
        </ul>
      </div>
      <div>
        <h4>Reach Us</h4>
        <ul class="footer-contact">
          <li><i>📍</i><span>${esc(SITE.address)}</span></li>
          <li><i>📞</i><span><a href="${telHref(SITE.phones[0])}">${SITE.phones[0]}</a>, <a href="${telHref(SITE.phones[1])}">${SITE.phones[1]}</a></span></li>
          <li><i>✉</i><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Pandex Storage Systems Pvt. Ltd. | All Rights Reserved. Website Designed &amp; SEO By Webclick® Digital Pvt. Ltd.</span>
      <span><a href="admin.html">Admin</a> · <a href="https://www.webclickindia.com/" target="_blank" rel="noopener">Website Designing Company India</a></span>
    </div>
  </div>
</footer>`;
}

function floatWidgets() {
  return `<!-- floating widgets -->
<div class="float-rail">
  <a class="float-btn float-call" href="${telHref(SITE.phone)}" title="Call us">📞</a>
  <a class="float-btn float-wa" href="${esc(SITE.whatsapp)}" title="WhatsApp" target="_blank" rel="noopener">💬</a>
  <a class="float-btn float-enq" href="contact-us.html" title="Enquiry">✉</a>
</div>
<button class="to-top" title="Back to top">↑</button>
<div class="mobile-bar">
  <a class="b1" href="${telHref(SITE.phone)}">Call Now</a>
  <a class="b2" href="contact-us.html">Enquiry</a>
</div>`;
}

function quickForm(id) {
  return `<form class="enquiry-form form-grid" data-form="${id}" novalidate>
    <div class="form-success">Thank you for reaching us. Our team will get back to you shortly.</div>
    <div class="form-group full"><label>Name *</label><input type="text" name="name" required placeholder="Your name"></div>
    <div class="form-group full"><label>Email *</label><input type="email" name="email" required placeholder="you@company.com"></div>
    <div class="form-group full"><label>Phone *</label><input type="tel" name="phone" required placeholder="+91 ..."></div>
    <div class="form-group full"><label>Message</label><textarea name="message" rows="3" placeholder="Your requirements"></textarea></div>
    <div class="form-group full">
      <button class="btn btn-primary" type="submit" style="justify-content:center">Submit</button>
      <div class="form-note">For immediate assistance call <a href="${telHref(SITE.phone)}">${esc(SITE.phone)}</a>.</div>
    </div>
  </form>`;
}

function quoteModal() {
  return `<!-- quick enquiry modal (content preserved from original #exampleModal-two) -->
<div class="modal" id="exampleModal-two" role="dialog" aria-modal="true">
  <div class="modal-bg"></div>
  <div class="modal-card">
    <button class="modal-close" aria-label="Close">×</button>
    <h3>Quick Enquiry</h3>
    <p class="sub">For More Information, Visit Our Office or Send Us Email</p>
    <p style="margin-bottom:22px">We will be happy to assist you. Send us your query at<br>
      <a href="mailto:${esc(SITE.email)}"><strong>${esc(SITE.email)}</strong></a></p>
    ${quickForm("modal")}
  </div>
</div>`;
}

function pageHero(title, crumb) {
  return `<!-- page hero -->
<section class="page-hero">
  <div class="container">
    <h1>${esc(title)}</h1>
    <div class="breadcrumb"><a href="index.html">Home</a><span class="sep">|</span><span>${esc(crumb || title)}</span></div>
  </div>
</section>`;
}

function awardBlock() {
  return `<!-- award -->
<div class="feature-card reveal" style="align-items:center;margin-top:34px">
  <img src="${IMG}/home-award-cer-img.png" alt="Award ceremony">
  <div>
    <h3>Award-Winning Manufacturer</h3>
    <p>${esc(AWARD_TEXT)}</p>
  </div>
</div>`;
}

function ctaBand() {
  return `<!-- call to action -->
<section class="section-sm">
  <div class="container">
    <div class="cta-band reveal">
      <div>
        <h2>${esc(CTA_TEXT)}</h2>
      </div>
      <a class="btn btn-accent" href="contact-us.html" style="flex:none">Contact Us Now</a>
    </div>
  </div>
</section>`;
}

function presenceSection() {
  return `<!-- own-presence locations -->
<section class="section-sm">
  <div class="container presence-wrap">
    <span class="kicker">Our Presence</span>
    <h2 class="section-title">Serving Clients Across India</h2>
    <div class="chips collapsed">
      ${LOCATIONS.map((l) => `<span class="chip">${esc(l)}</span>`).join("\n      ")}
    </div>
    <button class="btn btn-outline presence-toggle">Show all locations</button>
  </div>
</section>`;
}

function productCard(p, label = "Read more") {
  return `<a class="product-card reveal" href="${p.file}">
    <div class="thumb"><img src="${p.img}" alt="${esc(p.name)}"><span class="badge-view">${esc(label)}</span></div>
    <div class="body">
      <h3>${esc(p.name)}</h3>
      <span class="more">${esc(label)}</span>
    </div>
  </a>`;
}

function homeMarquee() {
  return `<div class="logo-marquee">
      <div class="logo-track">
        ${CLIENT_LOGOS.map((n) => `<div class="logo-item"><img src="${IMG}/home-logos/${n}.webp" alt="Client logo"></div>`).join("\n        ")}
      </div>
    </div>`;
}

/* ---------------- pages ---------------- */

function homePage() {
  const heroSlides = HERO.map((s, i) => `<div class="hero-slide ${i === 0 ? "active" : ""}" data-title="${esc(s.title)}" data-href="${s.href}"><img src="${s.img}" alt="${esc(s.title)}"></div>`).join("\n  ");
  const heroDots = HERO.map((_, i) => `<span class="${i === 0 ? "active" : ""}"></span>`).join("");
  return page(
    `Pandex Storage Systems Pvt. Ltd. - Your Single Destination For Quality Storage Solutions`,
    "Pandex Storage Systems Pvt. Ltd. — leading manufacturer, supplier and exporter of industrial storage solutions: pallet racks, mezzanine floors, slotted angle racks, bins, cable trays and more.",
    `<!-- hero -->
<section class="hero">
  ${heroSlides}
  <div class="hero-content">
    <div class="container animate-in">
      <div class="hero-kicker">Manufacturer · Supplier · Exporter</div>
      <h2 id="hero-title">${esc(HERO[0].title)}</h2>
      <p>Your Single Destination For Quality Storage Solutions</p>
      <div class="hero-actions">
        <a class="btn btn-accent" id="hero-cta" href="${HERO[0].href}">View Product</a>
        <a class="btn btn-ghost" href="our-products.html">Our Products</a>
        <a class="btn btn-ghost" href="contact-us.html">Contact Us Now</a>
      </div>
    </div>
  </div>
  <div class="hero-dots">${heroDots}</div>
  <div class="hero-nav">
    <button class="prev" aria-label="Previous slide">‹</button>
    <button class="next" aria-label="Next slide">›</button>
  </div>
  <div class="hero-progress"></div>
</section>

<!-- stats -->
<section class="stats">
  <div class="container">
    <div class="stats-grid">
      <div class="stat-card reveal"><div class="num">1974</div><div class="lbl">Established</div></div>
      <div class="stat-card reveal"><div class="num">${PRODUCTS.length}</div><div class="lbl">Product Categories</div></div>
      <div class="stat-card reveal"><div class="num">${CLIENT_SECTIONS.length}</div><div class="lbl">Industry Segments Served</div></div>
      <div class="stat-card reveal"><div class="num">${LOCATIONS.length}</div><div class="lbl">Cities Served Pan-India</div></div>
    </div>
  </div>
</section>

<!-- welcome -->
<section class="section">
  <div class="container about-grid">
    <div class="reveal">
      <span class="kicker">${esc(WELCOME.kicker)}</span>
      <h1 class="section-title">${esc(WELCOME.h1)}</h1>
      ${WELCOME.paras.map((p) => `<p class="section-lead" style="margin-bottom:14px">${esc(p)}</p>`).join("\n      ")}
      <a class="btn btn-primary" href="about-us.html">Learn More About Us</a>
    </div>
    <div class="about-media reveal">
      <img src="${IMG}/home-slider-img1.jpg" alt="Pandex storage racking installation">
      <div class="about-badge"><div class="num">1974</div><div class="lbl">Established</div></div>
    </div>
  </div>
</section>

<!-- features -->
<section class="section" style="background:#fff">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <span class="kicker" style="justify-content:center">Why Choose Us</span>
      <h2 class="section-title">Built on Quality, Service &amp; Trust</h2>
    </div>
    <div class="feature-grid">
      ${FEATURES.map((f) => `<div class="feature-card reveal">
        <img src="${f.icon}" alt="${esc(f.title)}">
        <div><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>
      </div>`).join("\n      ")}
      ${awardBlock()}
    </div>
  </div>
</section>

<!-- products -->
<section class="section">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <span class="kicker" style="justify-content:center">Our Products</span>
      <h2 class="section-title">Our Products</h2>
    </div>
    <div class="product-grid">
      ${PRODUCTS.map((p) => productCard(p)).join("\n      ")}
    </div>
    <div style="text-align:center;margin-top:42px"><a class="btn btn-outline" href="our-products.html">View All Products</a></div>
  </div>
</section>

<!-- testimonials -->
<section class="section" style="background:#fff">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <span class="kicker" style="justify-content:center">Testimonials</span>
      <h2 class="section-title">What Our Clients Say</h2>
    </div>
    <div class="testi-grid">
      ${TESTIMONIALS.map((t) => `<div class="testi-card reveal">
        <div class="quote-mark">“</div>
        <div class="stars">★★★★★</div>
        <p>${esc(t.quote)}</p>
        <div class="who">- ${esc(t.name)}</div>
      </div>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- clients -->
<section class="section-sm">
  <div class="container">
    <div style="text-align:center;margin-bottom:30px">
      <span class="kicker" style="justify-content:center">Our Clients</span>
      <h2 class="section-title">Trusted by Leading Businesses</h2>
    </div>
    ${homeMarquee()}
    <div style="text-align:center;margin-top:34px"><a class="btn btn-outline" href="clients.html">View All Clients</a></div>
  </div>
</section>

${presenceSection()}
${ctaBand()}`,
    "home"
  );
}

function aboutPage() {
  return page(
    "About Us - Pandex Storage Systems Pvt. Ltd.",
    "Company profile of Pandex Storage Systems Pvt. Ltd. — manufacturing industrial storage systems since 1974.",
    `${pageHero("About Us")}
<section class="section">
  <div class="container">
    <div class="prose reveal">
      <h2>${esc(ABOUT.h1)}</h2>
      ${ABOUT.paras.map((p) => `<p>${esc(p)}</p>`).join("\n      ")}
      <p>${esc(ABOUT.customersLine)}</p>
      ${awardBlock()}
    </div>
  </div>
</section>
${ctaBand()}`,
    "about"
  );
}

function allProductsPage() {
  return page(
    "Our Products - Pandex Storage Systems Pvt. Ltd.",
    "Browse the complete range of Pandex industrial storage systems: pallet racks, mezzanine floors, bins, cable trays and more.",
    `${pageHero("Our Products")}
<section class="section">
  <div class="container layout-2">
    <div>
      <div class="product-grid" style="grid-template-columns:repeat(2,1fr)">
        ${PRODUCTS.map((p) => productCard(p)).join("\n        ")}
      </div>
      ${awardBlock()}
    </div>
    <div class="side-card reveal">
      <h3>Quick Now</h3>
      ${quickForm("all-products")}
    </div>
  </div>
</section>
${ctaBand()}`,
    "all-products"
  );
}

function productPage(p) {
  return page(
    `${p.name} - Pandex Storage Systems Pvt. Ltd.`,
    `Explore ${p.name} — high-quality storage solutions by Pandex Storage Systems Pvt. Ltd.`,
    `${pageHero(p.name)}
<section class="section">
  <div class="container layout-2">
    <div class="prose reveal">
      ${p.body}
      <h5 class="related-title">Related Products</h5>
      <div class="gallery-grid">
        ${p.gallery.map(([f, cap]) => `<div class="gallery-item"><img src="${GAL}/${f}" alt="${esc(cap)}"><div class="cap">${esc(cap)}</div></div>`).join("\n        ")}
      </div>
      ${awardBlock()}
    </div>
    <div class="side-card reveal">
      <h3>Quick Now</h3>
      ${quickForm(p.file)}
      <h3 style="margin-top:28px">More Products</h3>
      <ul>
        ${PRODUCTS.map((x) => `<li><a href="${x.file}">${esc(x.name)}</a></li>`).join("\n        ")}
      </ul>
    </div>
  </div>
</section>
${ctaBand()}`,
    "products"
  );
}

function clientsPage() {
  return page(
    "clients - Pandex Storage Systems Pvt. Ltd.",
    "Leading businesses across India trust Pandex for their warehouse storage needs.",
    `${pageHero("Clients")}
<section class="section">
  <div class="container">
    ${CLIENT_SECTIONS.map((sec) => `<div class="reveal" style="margin-bottom:52px">
      <h2 class="section-title" style="font-size:26px">${esc(sec.title)}</h2>
      <div class="logo-wall">
        ${sec.logos.map((f) => `<div class="logo-item"><img src="${IMG}/client-logos/${sec.dir}/${f}" alt="${esc(sec.title)} client logo" loading="lazy"></div>`).join("\n        ")}
      </div>
    </div>`).join("\n    ")}
    <div class="prose reveal">
      <p>${esc(ABOUT.customersLine)}</p>
    </div>
    ${awardBlock()}
  </div>
</section>
${ctaBand()}`,
    "clients"
  );
}

function certificationPage() {
  return page(
    "Certification - Pandex Storage Systems Pvt. Ltd.",
    "ISO, NSIC, MSME and BIFMA certificates of Pandex Storage Systems Pvt. Ltd.",
    `${pageHero("Certificates")}
<section class="section">
  <div class="container">
    <div class="gallery-grid">
      ${CERTS.map(([f, cap]) => `<div class="gallery-item reveal"><img src="${IMG}/${f}" alt="${esc(cap)}"><div class="cap">${esc(cap)}</div></div>`).join("\n      ")}
    </div>
    ${awardBlock()}
  </div>
</section>
${ctaBand()}`,
    "certification"
  );
}

function contactPage() {
  return page(
    "Contact Us - Pandex Storage Systems Pvt. Ltd.",
    "Contact Pandex Storage Systems Pvt. Ltd. — B-24, DSIDC Complex, GT Road, Jhilmil Industrial Area, Delhi-110095, India.",
    `${pageHero("Contact Us")}
<section class="section">
  <div class="container contact-grid">
    <div class="info-card reveal">
      <h3 style="margin-bottom:10px">Information</h3>
      <div class="info-row"><div class="ico">📍</div><div><div class="lbl">Address</div><div class="val">${esc(SITE.address)}</div></div></div>
      <div class="info-row"><div class="ico">📱</div><div><div class="lbl">Mobile No.</div><div class="val">${SITE.phones.map((n) => `<a href="${telHref(n)}">${n}</a>`).join(", ")}</div></div></div>
      <div class="info-row"><div class="ico">☎</div><div><div class="lbl">Phone No.</div><div class="val">${SITE.landlines.map((n) => `<a href="${telHref(n)}">${n}</a>`).join(", ")}</div></div></div>
      <div class="info-row"><div class="ico">✉</div><div><div class="lbl">Email</div><div class="val"><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></div></div></div>
      <div class="info-row"><div class="ico">🏢</div><div><div class="lbl">CIN</div><div class="val">${esc(SITE.cin)}</div></div></div>
      <div class="info-row"><div class="ico">🧾</div><div><div class="lbl">GSTIN</div><div class="val">${esc(SITE.gstin)}</div></div></div>
      <div class="info-row"><div class="ico">🌐</div><div><div class="lbl">Website</div><div class="val"><a href="index.html">${esc(SITE.email)}</a></div></div></div>
    </div>
    <div class="form-card reveal">
      <h3 style="margin-bottom:8px">Contact Us</h3>
      <p class="section-lead" style="font-size:15px;margin-bottom:20px">We will be happy to assist you. Send us your query and our team will get back to you shortly.</p>
      ${quickForm("contact")}
    </div>
  </div>
  <div class="container" style="margin-top:42px">
    <h2 style="margin-bottom:18px">Contact Us</h2>
    <a href="${esc(SITE.mapLink)}" target="_blank" rel="noopener" style="font-weight:700;display:inline-block;margin-bottom:14px">Maps →</a>
    <iframe class="map-frame" title="Pandex location map" loading="lazy" src="${esc(SITE.mapEmbed)}"></iframe>
    ${awardBlock()}
  </div>
</section>
${presenceSection()}`,
    "contact"
  );
}

function sitemapPage() {
  const links = [
    ["index.html", "Home"], ["about-us.html", "About Us"], ["our-products.html", "Our Products"],
    ["clients.html", "Clients"], ["certification.html", "Certification"], ["contact-us.html", "Contact Us"],
    ...PRODUCTS.map((p) => [p.file, p.name]),
  ];
  return page(
    "Sitemap - Pandex Storage Systems Pvt. Ltd.",
    "Sitemap of the Pandex Storage Systems website.",
    `${pageHero("Sitemap")}
<section class="section">
  <div class="container">
    <div class="prose reveal">
      <h2>All Pages</h2>
      <ul class="benefits">
        ${links.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("\n        ")}
      </ul>
    </div>
  </div>
</section>`,
    ""
  );
}

/* ---------------- admin panel (UI demo) ---------------- */
function adminPage() {
  const galleryCount = PRODUCTS.reduce((n, p) => n + p.gallery.length, 0);
  const productRows = PRODUCTS.map((p, i) => `<tr>
    <td>${String(i + 1).padStart(2, "0")}</td>
    <td><strong>${esc(p.name)}</strong></td>
    <td><code>${esc(p.file)}</code></td>
    <td>${p.gallery.length} images</td>
    <td><span class="tag tag-green">● Published</span></td>
    <td><button class="btn btn-outline btn-sm">Edit</button></td>
  </tr>`).join("\n          ");
  const enquiryRows = [
    ["Rahul Sharma", "rahul.sharma@example.com", "Mobile Compactors", "New", "tag-blue"],
    ["Priya Patel", "priya.patel@example.com", "Heavy Duty Pallet Racks", "In Progress", "tag-amber"],
    ["Amit Singh", "amit.singh@example.com", "Slotted Angle Mezzanine Floor", "Replied", "tag-green"],
    ["Sneha Gupta", "sneha.gupta@example.com", "Cable Trays", "New", "tag-blue"],
  ].map(([n, e, prod, st, cls]) => `<tr>
    <td><strong>${n}</strong></td>
    <td>${e}</td>
    <td>${prod}</td>
    <td><span class="tag ${cls}">${st}</span></td>
    <td>2026-12-19</td>
    <td><button class="btn btn-outline btn-sm">View</button></td>
  </tr>`).join("\n          ");
  const navItems = [["▦", "Dashboard", true], ["◫", "Products", false], ["🖼", "Media Library", false], ["📄", "Pages", false],
    ["✉", "Enquiries", false], ["🤝", "Clients", false], ["🏅", "Certificates", false], ["⚙", "Settings", false]]
    .map(([ico, label, active]) => `<button class="admin-nav-item ${active ? "active" : ""}"><span class="ico">${ico}</span> ${label}</button>`).join("\n        ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Panel — Pandex Storage Systems Pvt. Ltd.</title>
<meta name="robots" content="noindex, nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/app.css">
<link rel="stylesheet" href="assets/admin.css">
</head>
<body>

<!-- ============ LOGIN ============ -->
<div class="admin-login-wrap">
  <div class="admin-brand-panel">
    <div class="logo-line">
      <img src="${IMG}/logo.png" alt="Pandex logo">
      <span class="brand-name" style="color:#fff">Pandex Storage Systems<small style="color:#ffb59e">Admin Panel</small></span>
    </div>
    <div>
      <h1>Manage your storage business in one place.</h1>
      <p>Products, media, pages, enquiries and certificates — the complete content management experience for Pandex Storage Systems Pvt. Ltd.</p>
      <ul class="admin-feat">
        <li><span class="tick">✓</span> Product &amp; gallery management</li>
        <li><span class="tick">✓</span> Enquiry inbox with status tracking</li>
        <li><span class="tick">✓</span> Pages, clients &amp; certificates</li>
        <li><span class="tick">✓</span> Mobile-friendly dashboard</li>
      </ul>
    </div>
    <div class="legal">© 2026 Pandex Storage Systems Pvt. Ltd. — Admin UI demo</div>
  </div>
  <div class="admin-form-panel">
    <div class="admin-login-card">
      <h2>Welcome back</h2>
      <p class="sub">Sign in to the admin panel to continue</p>
      <div class="admin-error"></div>
      <form id="admin-login-form" novalidate>
        <div class="admin-field">
          <label for="admin-email">Email</label>
          <div class="input-wrap"><input id="admin-email" type="email" name="email" placeholder="admin@pandex.in" autocomplete="username" required></div>
        </div>
        <div class="admin-field">
          <label for="admin-password">Password</label>
          <div class="input-wrap">
            <input id="admin-password" type="password" name="password" placeholder="••••••••••••" autocomplete="current-password" required>
            <button type="button" class="peek">SHOW</button>
          </div>
        </div>
        <div class="admin-remember">
          <label><input type="checkbox" checked> Remember me</label>
          <a href="contact-us.html">Forgot password?</a>
        </div>
        <button class="btn btn-primary" type="submit">Sign In</button>
      </form>
      <div class="admin-hint">
        <strong>Demo credentials</strong> (front-end UI preview — not a real auth system):<br>
        Email: <strong>admin@pandex.in</strong> &nbsp;·&nbsp; Password: <strong>Pandex@Admin2026</strong>
      </div>
    </div>
  </div>
</div>

<!-- ============ DASHBOARD ============ -->
<div class="admin-shell" style="display:none">
  <aside class="admin-sidebar">
    <div class="logo-line">
      <img src="${IMG}/logo.png" alt="Pandex logo">
      <span class="brand-name">Pandex Admin</span>
    </div>
    ${navItems}
    <div class="side-foot">
      v1.0 · UI demo<br>
      <button class="btn btn-accent btn-sm admin-logout" data-logout style="margin-top:10px">Log Out</button>
    </div>
  </aside>
  <div class="admin-mobile-overlay"></div>
  <main class="admin-main">
    <div class="admin-topbar">
      <button class="hamb" aria-label="Menu">☰</button>
      <div class="admin-search"><span>🔍</span><input type="text" placeholder="Search products, enquiries..."></div>
      <div class="admin-user">
        <div class="avatar">PA</div>
        <div class="who"><strong>Pandex Admin</strong><small>Administrator</small></div>
        <button class="btn btn-outline btn-sm" data-logout>Log out</button>
      </div>
    </div>
    <div class="admin-content">
      <div class="admin-cards">
        <div class="admin-stat"><div class="chip-ico">◫</div><div class="num" data-count="${PRODUCTS.length}">0</div><div class="lbl">Products</div></div>
        <div class="admin-stat"><div class="chip-ico">📄</div><div class="num" data-count="22">0</div><div class="lbl">Pages</div></div>
        <div class="admin-stat"><div class="chip-ico">🖼</div><div class="num" data-count="${galleryCount}">0</div><div class="lbl">Gallery Images</div></div>
        <div class="admin-stat"><div class="chip-ico">✉</div><div class="num" data-count="4">0</div><div class="lbl">Open Enquiries</div></div>
      </div>

      <div class="admin-panel">
        <div class="panel-head">
          <h3>Products</h3>
          <button class="btn btn-primary btn-sm">+ Add Product</button>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table" data-product-table>
            <thead><tr><th>#</th><th>Product</th><th>Page</th><th>Media</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
          ${productRows}
            </tbody>
          </table>
        </div>
      </div>

      <div class="admin-grid-2">
        <div class="admin-panel">
          <div class="panel-head">
            <h3>Recent Enquiries</h3>
            <span class="tag tag-amber">Sample data</span>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Product</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
          ${enquiryRows}
              </tbody>
            </table>
          </div>
        </div>
        <div class="admin-panel">
          <div class="panel-head"><h3>Quick Info</h3></div>
          <div class="panel-body">
            <p style="font-size:14px;color:#33465c"><strong>Content status</strong></p>
            <div class="admin-bar"><i style="width:100%"></i></div>
            <p class="admin-note">All ${PRODUCTS.length} products · 22 pages · ${galleryCount} gallery images synced from site content.</p>
            <p style="font-size:14px;color:#33465c;margin-top:18px"><strong>Certificates</strong></p>
            <div class="admin-bar"><i style="width:100%"></i></div>
            <p class="admin-note">ISO · NSIC ×2 · MSME ×3 · BIFMA · Client List — all published.</p>
            <p class="admin-note" style="margin-top:18px">Note: this panel is a <strong>front-end UI demo</strong> on static hosting. The live enquiries feed connects when a form backend is wired.</p>
          </div>
        </div>
      </div>
    </div>
  </main>
</div>

<script src="assets/admin.js"></script>
</body>
</html>`;
}

/* ---------------- build ---------------- */
const pages = {
  "index.html": homePage(),
  "about-us.html": aboutPage(),
  "our-products.html": allProductsPage(),
  "clients.html": clientsPage(),
  "certification.html": certificationPage(),
  "contact-us.html": contactPage(),
  "sitemap.html": sitemapPage(),
  "admin.html": adminPage(),
};
for (const p of PRODUCTS) pages[p.file] = productPage(p);

for (const [name, html] of Object.entries(pages)) {
  writeFileSync(join(OUT, name), html, "utf8");
}
console.log(`Built ${Object.keys(pages).length} pages into site/`);
