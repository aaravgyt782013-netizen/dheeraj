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
