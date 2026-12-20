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

function page(title, desc, body, active = "", headExtra = "", extraScripts = "") {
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
${headExtra}
</head>
<body>
<div class="preloader"><div class="pl-mark">PANDEX</div><div class="pl-bar"><i></i></div></div>
<div class="scroll-progress"></div>
${topbar()}
${header(active)}
${body}
${footer()}
${floatWidgets()}
${quoteModal()}
<script src="assets/app.js"></script>${extraScripts}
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
      <a class="btn btn-outline" href="shelf-planner.html">Shelf Planner</a>
      <a class="btn btn-primary" href="contact-us.html">Get In Touch</a>
      <button class="theme-toggle" title="Toggle dark mode" aria-label="Toggle dark mode">☾</button>
      <button class="burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-nav">
  <div class="panel">
    <button class="mclose" style="float:right;border:0;background:none;font-size:26px;cursor:pointer">×</button>
    <a href="index.html">Home</a>
    <a href="shelf-planner.html">Shelf Planner</a>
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
    ["shelf-planner.html", "Shelf Planner"], ["clients.html", "Clients"], ["certification.html", "Certification"], ["contact-us.html", "Contact Us"], ["sitemap.html", "Sitemap"]]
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
<button class="to-top" title="Back to top"><svg viewBox="0 0 48 48"><circle class="ring-bg" cx="24" cy="24" r="20"/><circle class="ring-fg" cx="24" cy="24" r="20"/></svg><span>↑</span></button>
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

const FAQS = [
  ["What types of storage systems do Pandex manufacture?",
   "We manufacture heavy duty 2-Tiers/3-Tiers slotted angle storage systems, heavy duty mezzanine floors, heavy duty industrial sheds, pallet racks, cable trays, library stacks, plastic bins and drawers and all related accessories for all sections of industries."],
  ["Can I get a customised shelving configuration?",
   "Yes — our systems are engineered to fit more storage in your available floor area, with adjustable shelf spacing and flexible configurations. Share your requirements through the Quick Enquiry form or design a starting setup with our Shelf Planner."],
  ["Which industries do you serve?",
   "Our satisfied customers include AIR FORCE, C.P.W.D., Sahara Airlines, Eicher Tractors, Sumi Motherson Group, Indian Oil, Emami Ltd, GKN Driveline and many more across government, automotive, telecom, pharma, retail, logistics and hospitality sectors."],
  ["Where do you supply and install?",
   "We supply across India — Delhi NCR, Mumbai, Chennai, Baddi, Jaipur, Haridwar, Mundra Port and many more locations. Our manufacturing units are in Shahdara, Delhi, with a new production unit coming up at Industrial Area, Alwar (Rajasthan)."],
  ["How can I request a quotation?",
   `Call ${SITE.phone}, email ${SITE.email}, or send your requirements through our contact form — our team will get back to you shortly.`],
  ["Is there a product catalogue?",
   "Yes — you can download our E-Catalogue and Client List from the top of any page, or browse every product with photos on the Our Products page."]
];

function faqSection() {
  return `<!-- FAQ -->
<section class="section">
  <div class="container layout-2">
    <div class="reveal">
      <span class="kicker">FAQ</span>
      <h2 class="section-title" style="font-size:clamp(26px,3vw,36px)">Frequently Asked Questions</h2>
      <div class="faq-list">
        ${FAQS.map(([q, a], i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
      </div>
    </div>
    <div class="side-card reveal">
      <h3>Still have questions?</h3>
      <p style="color:var(--muted);font-size:15px;margin-bottom:18px">Talk to our experts — we are happy to help with any requirement.</p>
      <a class="btn btn-primary" href="tel:${SITE.phones[0].replace(/[^0-9+]/g, "")}" style="width:100%;justify-content:center">Call ${SITE.phones[0]}</a>
      <a class="btn btn-outline" href="mailto:${esc(SITE.email)}" style="width:100%;justify-content:center;margin-top:10px">Email Us</a>
    </div>
  </div>
</section>`;
}

function faqJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(([q, a]) => ({
      "@type": "Question", name: q,
      acceptedAnswer: { "@type": "Answer", text: a }
    }))
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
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

<!-- marquee strip -->
<div class="marquee-strip" aria-hidden="true">
  <div class="ms-track">
    <span>Storage Racks</span><i>◆</i><span>Mezzanine Floors</span><i>◆</i><span>Shelving Systems</span><i>◆</i><span>Pallet Racking</span><i>◆</i><span>Bins &amp; Lockers</span><i>◆</i><span>Cable Trays</span><i>◆</i>
    <span>Storage Racks</span><i>◆</i><span>Mezzanine Floors</span><i>◆</i><span>Shelving Systems</span><i>◆</i><span>Pallet Racking</span><i>◆</i><span>Bins &amp; Lockers</span><i>◆</i><span>Cable Trays</span><i>◆</i>
  </div>
</div>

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
<section class="section section-white">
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

<!-- shelf planner promo -->
<section class="section-sm">
  <div class="container">
    <div class="planner-promo reveal">
      <div>
        <span class="kicker" style="color:#ffd9cd">Interactive Tool</span>
        <h2>Design Your Shelving in Seconds</h2>
        <p>Choose your rack type, set the exact dimensions and shelf levels, watch a live preview update as you go — then send the setup straight to our experts for a quotation.</p>
        <a class="btn btn-accent" href="shelf-planner.html">Open Shelf Planner</a>
      </div>
      <div class="pp-visual" aria-hidden="true">
        <svg viewBox="0 0 340 240" width="340" height="240">
          <rect x="40" y="20" width="12" height="196" rx="3" fill="#8fb0ff"/>
          <rect x="288" y="20" width="12" height="196" rx="3" fill="#8fb0ff"/>
          <rect x="40" y="204" width="260" height="12" rx="3" fill="#6c8fff"/>
          <rect x="52" y="52" width="236" height="11" rx="3" fill="#fff" opacity=".95"/>
          <rect x="52" y="102" width="236" height="11" rx="3" fill="#fff" opacity=".95"/>
          <rect x="52" y="152" width="236" height="11" rx="3" fill="#fff" opacity=".95"/>
          <rect x="76" y="28" width="58" height="24" rx="4" fill="#ff9d80"/>
          <rect x="152" y="28" width="58" height="24" rx="4" fill="#ffd28f"/>
          <rect x="118" y="78" width="58" height="24" rx="4" fill="#a5e8c6"/>
          <rect x="196" y="128" width="58" height="24" rx="4" fill="#ffd28f"/>
          <rect x="96" y="170" width="58" height="34" rx="4" fill="#ff9d80"/>
        </svg>
      </div>
    </div>
  </div>
</section>

<!-- industries -->
<section class="section section-white">
  <div class="container">
    <div class="section-head">
      <span class="kicker">Industries We Serve</span>
      <h2 class="section-title">Storage Solutions for Every Industry</h2>
      <p class="section-lead">Decades of installations across India's busiest warehouses, factories, institutions and stores.</p>
    </div>
    <div class="tabs-wrap">
      <div class="tabs-bar" role="tablist">
        <button class="tab-btn active" data-tab="warehouse">Warehouse &amp; Logistics</button>
        <button class="tab-btn" data-tab="automotive">Automotive &amp; Engineering</button>
        <button class="tab-btn" data-tab="pharma">Pharma &amp; Chemicals</button>
        <button class="tab-btn" data-tab="retail">Retail &amp; E-Commerce</button>
        <button class="tab-btn" data-tab="office">Offices &amp; Institutions</button>
      </div>
      <div class="tab-panels">
        <div class="tab-panel active" data-panel="warehouse">
          <h3>High-density storage for fast-moving inventory</h3>
          <p>Heavy duty pallet racking, drive-in and FIFO systems engineered for forklift operations, bulk storage and dispatch-ready organisation.</p>
          <div class="tab-links">
            <a href="heavy-duty-pallet-racks.html">Heavy Duty Pallet Racks</a>
            <a href="drive-in-racking.html">Drive in Racking</a>
            <a href="fifo-racks.html">Fifo Racks</a>
            <a href="long-span-racks.html">Long Span Racks</a>
          </div>
        </div>
        <div class="tab-panel" data-panel="automotive">
          <h3>Robust racking for parts, tools and components</h3>
          <p>Slotted angle racks, cantilever racks and metal bins keep heavy components sorted, accessible and safe on the shop floor.</p>
          <div class="tab-links">
            <a href="slotted-angle-racks.html">Slotted Angle Racks</a>
            <a href="cantilever-racks.html">Cantilever Racks</a>
            <a href="metal-bins.html">Metal Bins</a>
            <a href="metal-pallets.html">Metal Pallets</a>
          </div>
        </div>
        <div class="tab-panel" data-panel="pharma">
          <h3>Clean, organised storage with maximum space use</h3>
          <p>Mobile compactors and sealed bins help maintain orderly, space-efficient storage for sensitive inventory and records.</p>
          <div class="tab-links">
            <a href="mobile-compactors.html">Mobile Compactors</a>
            <a href="metal-bins.html">Metal Bins</a>
            <a href="fifo-racks.html">Fifo Racks</a>
            <a href="plastic-bins.html">Plastic Bins</a>
          </div>
        </div>
        <div class="tab-panel" data-panel="retail">
          <h3>Backroom and stockroom shelving that scales</h3>
          <p>Long span shelving and bins keep fast-selling stock easy to find, quick to count and simple to replenish.</p>
          <div class="tab-links">
            <a href="long-span-racks.html">Long Span Racks</a>
            <a href="plastic-bins.html">Plastic Bins</a>
            <a href="slotted-angle-racks.html">Slotted Angle Racks</a>
            <a href="slotted-angle-multi-level-racking.html">Multi Level Racking</a>
          </div>
        </div>
        <div class="tab-panel" data-panel="office">
          <h3>Archives, records and multi-level storage</h3>
          <p>Mezzanine floors, multi-level racking and cable trays turn offices, libraries and institutions into organised, space-smart workplaces.</p>
          <div class="tab-links">
            <a href="modular-mezzanine-floor.html">Modular Mezzanine Floor</a>
            <a href="slotted-angle-multi-level-racking.html">Slotted Angle Multi Level Racking</a>
            <a href="cable-trays.html">Cable Trays</a>
            <a href="mobile-compactors.html">Mobile Compactors</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- testimonials -->
<section class="section section-white">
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

<!-- process timeline -->
<section class="section section-white">
  <div class="container">
    <div class="section-head">
      <span class="kicker">How We Work</span>
      <h2 class="section-title">From Requirement to Installation</h2>
      <p class="section-lead">A proven five-step process refined across five decades of storage projects.</p>
    </div>
    <div class="timeline">
      <div class="tl-step reveal"><div class="tl-dot">1</div><h3>Consultation</h3><p>Share your space, inventory and workflow requirements with our experts.</p></div>
      <div class="tl-step reveal"><div class="tl-dot">2</div><h3>Site Study &amp; Design</h3><p>Our team studies your floor plan and proposes the right racking configuration.</p></div>
      <div class="tl-step reveal"><div class="tl-dot">3</div><h3>Manufacturing</h3><p>Units are fabricated at our Delhi plant with in-house paint booth, ovens and R&amp;D support.</p></div>
      <div class="tl-step reveal"><div class="tl-dot">4</div><h3>Installation</h3><p>Professional on-site installation with minimal disruption to your operations.</p></div>
      <div class="tl-step reveal"><div class="tl-dot">5</div><h3>After-Sales Support</h3><p>Long-lasting free service for all our valuable clients.</p></div>
    </div>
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
${faqSection()}
${presenceSection()}`,
    "contact",
    faqJsonLd()
  );
}

function sitemapPage() {
  const links = [
    ["index.html", "Home"], ["about-us.html", "About Us"], ["our-products.html", "Our Products"],
    ["shelf-planner.html", "Shelf Planner"], ["clients.html", "Clients"], ["certification.html", "Certification"], ["contact-us.html", "Contact Us"],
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

/* ---------------- shelf planner ---------------- */
function shelfPlannerPage() {
  return page(
    "Shelf Planner — Pandex Storage Systems Pvt. Ltd.",
    "Design your custom shelving or racking setup with the interactive Pandex Shelf Planner — pick a rack type, set dimensions and shelf levels, see a live preview and request a quote.",
    `${pageHero("Shelf Planner", "Shelf Planner")}
<section class="section">
  <div class="container">
    <div class="section-head">
      <span class="kicker">Interactive Tool</span>
      <h2 class="section-title">Build Your Shelf, See It Live</h2>
      <p class="section-lead">Set the rack type, dimensions and shelf levels — the preview and capacity estimate update instantly.</p>
    </div>
    <div class="planner-grid">
      <div class="side-card reveal planner-controls">
        <h3>Configuration</h3>
        <div class="preset-row">
          <button class="chip preset" data-preset="home" type="button">Home Garage</button>
          <button class="chip preset" data-preset="warehouse" type="button">Warehouse</button>
          <button class="chip preset" data-preset="office" type="button">Office Archive</button>
          <button class="chip preset" data-preset="retail" type="button">Retail Backroom</button>
          <button class="chip preset" data-preset="fifo" type="button">Industrial FIFO</button>
        </div>
        <div class="form-group" style="margin:20px 0">
          <label for="pl-type">Rack Type</label>
          <select id="pl-type">
            <option value="slotted-angle-racks.html|Slotted Angle Racks|Adjustable, economical shelving for light to medium loads">Slotted Angle Racks</option>
            <option value="long-span-racks.html|Long Span Racks|Wide-span shelving for bulky items and cartons">Long Span Racks</option>
            <option value="heavy-duty-pallet-racks.html|Heavy Duty Pallet Racks|Forklift-friendly racking for heavy palletised loads">Heavy Duty Pallet Racks</option>
            <option value="fifo-racks.html|Fifo Racks|Gravity-fed flow racking for first-in-first-out stock">Fifo Racks</option>
            <option value="cantilever-racks.html|Cantilever Racks|Open-front storage for pipes, timber and long goods">Cantilever Racks</option>
            <option value="modular-mezzanine-floor.html|Modular Mezzanine Floor|Double your floor area with an elevated platform">Modular Mezzanine Floor</option>
          </select>
        </div>
        <div class="slider-row"><label>Width <output id="pl-w-val">1800 mm</output></label><input type="range" id="pl-w" min="600" max="3000" step="100" value="1800"></div>
        <div class="slider-row"><label>Height <output id="pl-h-val">2400 mm</output></label><input type="range" id="pl-h" min="900" max="6000" step="100" value="2400"></div>
        <div class="slider-row"><label>Depth <output id="pl-d-val">600 mm</output></label><input type="range" id="pl-d" min="300" max="1200" step="50" value="600"></div>
        <div class="slider-row"><label>Shelf Levels <output id="pl-l-val">4</output></label><input type="range" id="pl-l" min="2" max="8" step="1" value="4"></div>
        <div class="slider-row"><label>Load per Shelf <output id="pl-load-val">200 kg</output></label><input type="range" id="pl-load" min="50" max="1000" step="50" value="200"></div>
      </div>
      <div class="planner-stage reveal">
        <div class="planner-canvas"><svg id="pl-svg" viewBox="0 0 640 430" role="img" aria-label="Live shelving preview"></svg></div>
        <div class="planner-summary">
          <div class="ps-item"><div class="num" id="ps-cap">800</div><div class="lbl">Total Capacity (kg)</div></div>
          <div class="ps-item"><div class="num" id="ps-area">4.3</div><div class="lbl">Shelf Surface (m²)</div></div>
          <div class="ps-item"><div class="num" id="ps-foot">1.1</div><div class="lbl">Floor Footprint (m²)</div></div>
          <div class="ps-item"><div class="num" id="ps-levels">4</div><div class="lbl">Shelf Levels</div></div>
        </div>
        <div class="planner-cta">
          <div>
            <strong id="pl-match-name">Slotted Angle Racks</strong>
            <p class="form-note" id="pl-match-desc">Adjustable, economical shelving for light to medium loads</p>
          </div>
          <div class="planner-cta-btns">
            <a class="btn btn-outline" id="pl-view" href="slotted-angle-racks.html">View Product</a>
            <a class="btn btn-accent" id="pl-quote" href="contact-us.html">Get a Quote for this Setup</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
${ctaBand()}`,
    "",
    "",
    `<script src="assets/planner.js"></script>`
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
  "shelf-planner.html": shelfPlannerPage(),
  "admin.html": adminPage(),
};
for (const p of PRODUCTS) pages[p.file] = productPage(p);

for (const [name, html] of Object.entries(pages)) {
  writeFileSync(join(OUT, name), html, "utf8");
}
console.log(`Built ${Object.keys(pages).length} pages into site/`);
