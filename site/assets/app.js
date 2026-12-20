/* Pandex UI v2 — vanilla JS behaviors (public pages) */
(function () {
  "use strict";

  /* button sheen */
  document.querySelectorAll(".btn").forEach((b) => {
    if (!b.querySelector(".sheen")) b.insertAdjacentHTML("beforeend", '<span class="sheen"></span>');
  });

  /* scroll progress + sticky header + back-to-top */
  const header = document.querySelector(".site-header");
  const toTop = document.querySelector(".to-top");
  const progress = document.querySelector(".scroll-progress");
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > 500);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* mobile nav + products accordion */
  const burger = document.querySelector(".burger");
  const mnav = document.querySelector(".mobile-nav");
  if (burger && mnav) {
    burger.addEventListener("click", () => mnav.classList.add("open"));
    mnav.addEventListener("click", (e) => {
      if (e.target.classList.contains("mobile-nav")) mnav.classList.remove("open");
    });
    const closeBtn = mnav.querySelector(".mclose");
    if (closeBtn) closeBtn.addEventListener("click", () => mnav.classList.remove("open"));
    const acc = mnav.querySelector(".acc-toggle");
    const sub = mnav.querySelector(".sub");
    if (acc && sub) {
      acc.addEventListener("click", (e) => {
        e.preventDefault();
        acc.classList.toggle("open");
        sub.classList.toggle("open");
      });
    }
    /* close drawer when a link is chosen */
    mnav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mnav.classList.remove("open")));
  }

  /* hero slider: autoplay + dots + arrows + swipe + animated caption + progress */
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".hero-dots span"));
  const heroTitle = document.getElementById("hero-title");
  const heroCta = document.getElementById("hero-cta");
  const heroWrap = document.querySelector(".hero-content .container");
  const heroProgress = document.querySelector(".hero-progress");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reanimateCaption() {
    if (!heroWrap || reduceMotion) return;
    heroWrap.classList.remove("animate-in");
    void heroWrap.offsetWidth; /* reflow to restart animations */
    heroWrap.classList.add("animate-in");
  }

  if (slides.length > 1) {
    let idx = 0, timer, started = Date.now();
    const DURATION = 6000;

    function paintProgress() {
      if (!heroProgress) return;
      const pct = Math.min(1, (Date.now() - started) / DURATION);
      heroProgress.style.width = pct * 100 + "%";
      if (pct < 1) requestAnimationFrame(paintProgress);
    }

    function go(n) {
      slides[idx].classList.remove("active");
      if (dots[idx]) dots[idx].classList.remove("active");
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add("active");
      if (dots[idx]) dots[idx].classList.add("active");
      if (heroTitle && slides[idx].dataset.title) heroTitle.textContent = slides[idx].dataset.title;
      if (heroCta && slides[idx].dataset.href) heroCta.setAttribute("href", slides[idx].dataset.href);
      reanimateCaption();
      started = Date.now();
      requestAnimationFrame(paintProgress);
    }
    function auto() { timer = setInterval(() => go(idx + 1), DURATION); }
    dots.forEach((d, i) => d.addEventListener("click", () => { clearInterval(timer); go(i); auto(); }));
    const prev = document.querySelector(".hero-nav .prev"), next = document.querySelector(".hero-nav .next");
    if (prev) prev.addEventListener("click", () => { clearInterval(timer); go(idx - 1); auto(); });
    if (next) next.addEventListener("click", () => { clearInterval(timer); go(idx + 1); auto(); });

    /* touch swipe */
    const heroEl = document.querySelector(".hero");
    if (heroEl) {
      let x0 = null;
      heroEl.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      heroEl.addEventListener("touchend", (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 48) { clearInterval(timer); go(idx + (dx < 0 ? 1 : -1)); auto(); }
        x0 = null;
      }, { passive: true });
    }

    auto();
    requestAnimationFrame(paintProgress);
    reanimateCaption();
  } else {
    reanimateCaption();
  }

  /* scroll reveal */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* animated counters */
  const counters = document.querySelectorAll(".stat-card .num, .about-badge .num");
  function animateCount(el) {
    const raw = el.textContent.trim();
    const m = raw.match(/^([^\d]*)(\d[\d,]*)(.*)$/);
    if (!m) return;
    const prefix = m[1], target = parseInt(m[2].replace(/,/g, ""), 10), suffix = m[3];
    const isYear = m[2].length === 4 && target > 1900 && target < 2100;
    const from = isYear ? target - 74 : 0;
    if (reduceMotion) return;
    const t0 = performance.now(), dur = 1400;
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(from + (target - from) * eased).toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + m[2] + suffix;
    })(t0);
  }
  if ("IntersectionObserver" in window && counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  }

  /* logo marquee: duplicate track for seamless loop */
  document.querySelectorAll(".logo-track").forEach((track) => {
    track.innerHTML += track.innerHTML;
  });

  /* presence chips expand/collapse */
  const presenceToggle = document.querySelector(".presence-toggle");
  if (presenceToggle) {
    presenceToggle.addEventListener("click", function () {
      const wrap = this.closest(".presence-wrap").querySelector(".chips");
      const collapsed = wrap.classList.toggle("collapsed");
      this.textContent = collapsed ? "Show all locations" : "Show fewer locations";
    });
  }

  /* enquiry forms — front-end demo submission (static hosting: no /enquiry backend) */
  document.querySelectorAll("form.enquiry-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const success = form.querySelector(".form-success");
      if (success) {
        success.classList.add("show");
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();
    });
  });

  /* quote modal */
  const modal = document.getElementById("exampleModal-two");
  document.querySelectorAll("[data-open-quote]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (modal) modal.classList.add("open");
    });
  });
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal-bg") || e.target.classList.contains("modal-close")) {
        modal.classList.remove("open");
      }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.remove("open"); });
  }
})();

/* ==================== v3 features ==================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* preloader (once per session) */
  const pl = document.querySelector(".preloader");
  if (pl) {
    if (reduceMotion || sessionStorage.getItem("pandexSeen")) {
      pl.remove();
    } else {
      sessionStorage.setItem("pandexSeen", "1");
      const hide = () => { pl.classList.add("done"); setTimeout(() => pl.remove(), 600); };
      window.addEventListener("load", () => setTimeout(hide, 350));
      setTimeout(hide, 2600); /* fail-safe */
    }
  }

  /* dark mode */
  const themeBtn = document.querySelector(".theme-toggle");
  function applyTheme(t) {
    if (t === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (themeBtn) themeBtn.textContent = "☀";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (themeBtn) themeBtn.textContent = "☾";
    }
  }
  const savedTheme = localStorage.getItem("pandexTheme");
  if (savedTheme) applyTheme(savedTheme);
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("pandexTheme", next);
      applyTheme(next);
    });
  }

  /* back-to-top progress ring */
  const ringFg = document.querySelector(".to-top .ring-fg");
  if (ringFg) {
    window.addEventListener("scroll", () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? window.scrollY / h : 0;
      ringFg.style.strokeDashoffset = String(126 * (1 - pct));
    }, { passive: true });
  }

  /* magnetic hero buttons (pointer devices) */
  if (window.matchMedia("(hover:hover)").matches && !reduceMotion) {
    document.querySelectorAll(".hero-actions .btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }

  /* industry tabs */
  document.querySelectorAll(".tabs-wrap").forEach((wrap) => {
    const btns = wrap.querySelectorAll(".tab-btn");
    const panels = wrap.querySelectorAll(".tab-panel");
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((x) => x.classList.remove("active"));
      panels.forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      const p = wrap.querySelector(`.tab-panel[data-panel="${b.dataset.tab}"]`);
      if (p) p.classList.add("active");
    }));
  });

  /* ms-track marquee duplication (seamless loop) */
  document.querySelectorAll(".ms-track").forEach((t) => { t.innerHTML += t.innerHTML; });

  /* FAQ: close others for accordion feel (optional, native details still work) */
  document.querySelectorAll(".faq-list").forEach((list) => {
    const items = list.querySelectorAll("details");
    items.forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) items.forEach((o) => { if (o !== d) o.open = false; });
    }));
  });

  /* lightbox for gallery images */
  const imgs = Array.from(document.querySelectorAll(".gallery-item img"));
  if (imgs.length) {
    const lb = document.createElement("div");
    lb.className = "lb-overlay";
    lb.innerHTML = '<button class="lb-close" aria-label="Close">×</button><button class="lb-nav lb-prev" aria-label="Previous">‹</button><img alt=""><div class="lb-cap"></div><div class="lb-count"></div><button class="lb-nav lb-next" aria-label="Next">›</button>';
    document.body.appendChild(lb);
    const lbImg = lb.querySelector("img"), lbCap = lb.querySelector(".lb-cap"), lbCount = lb.querySelector(".lb-count");
    let cur = 0;
    function open(i) {
      cur = (i + imgs.length) % imgs.length;
      const img = imgs[cur];
      lbImg.src = img.src;
      lbImg.alt = img.alt || "";
      const cap = img.closest(".gallery-item")?.querySelector(".cap");
      lbCap.textContent = cap ? cap.textContent : (img.alt || "");
      lbCount.textContent = (cur + 1) + " / " + imgs.length;
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; }
    imgs.forEach((img, i) => {
      img.style.cursor = "zoom-in";
      img.addEventListener("click", () => open(i));
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", () => open(cur - 1));
    lb.querySelector(".lb-next").addEventListener("click", () => open(cur + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") open(cur - 1);
      if (e.key === "ArrowRight") open(cur + 1);
    });
  }

  /* contact page: pre-fill from Shelf Planner */
  const params = new URLSearchParams(location.search);
  if (params.get("setup") && document.querySelector("form.enquiry-form")) {
    const summary = params.get("setup");
    const form = document.querySelector(".form-card form.enquiry-form") || document.querySelector("form.enquiry-form");
    const note = document.createElement("div");
    note.className = "form-success show";
    note.textContent = "Shelf Planner setup loaded: " + summary;
    form.parentElement.insertBefore(note, form);
    const msg = form.querySelector("[name=message]");
    if (msg) msg.value = "Hello, I would like a quotation for this shelving setup: " + summary;
  }
})();
