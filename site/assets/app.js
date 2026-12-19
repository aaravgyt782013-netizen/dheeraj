/* Pandex UI refresh — vanilla JS behaviors (no framework) */
(function () {
  "use strict";

  /* sticky header shadow */
  const header = document.querySelector(".site-header");
  const toTop = document.querySelector(".to-top");
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* mobile nav */
  const burger = document.querySelector(".burger");
  const mnav = document.querySelector(".mobile-nav");
  if (burger && mnav) {
    burger.addEventListener("click", () => mnav.classList.add("open"));
    mnav.addEventListener("click", (e) => {
      if (e.target.classList.contains("mobile-nav") || e.target.classList.contains("mclose")) mnav.classList.remove("open");
    });
  }

  /* hero slider */
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".hero-dots span"));
  const heroTitle = document.getElementById("hero-title");
  const heroCta = document.getElementById("hero-cta");
  if (slides.length > 1) {
    let idx = 0, timer;
    function go(n) {
      slides[idx].classList.remove("active");
      if (dots[idx]) dots[idx].classList.remove("active");
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add("active");
      if (dots[idx]) dots[idx].classList.add("active");
      if (heroTitle && slides[idx].dataset.title) heroTitle.textContent = slides[idx].dataset.title;
      if (heroCta && slides[idx].dataset.href) heroCta.setAttribute("href", slides[idx].dataset.href);
    }
    function auto() { timer = setInterval(() => go(idx + 1), 6000); }
    dots.forEach((d, i) => d.addEventListener("click", () => { clearInterval(timer); go(i); auto(); }));
    const prev = document.querySelector(".hero-nav .prev"), next = document.querySelector(".hero-nav .next");
    if (prev) prev.addEventListener("click", () => { clearInterval(timer); go(idx - 1); auto(); });
    if (next) next.addEventListener("click", () => { clearInterval(timer); go(idx + 1); auto(); });
    auto();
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

  /* enquiry forms — front-end only demo submission.
     Original site POSTs to /enquiry (Laravel). On static Vercel hosting there is
     no backend, so we show the same success message client-side. */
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
      if (e.target.classList.contains("modal-bg") || e.target.classList.contains("modal-close") || e.target.classList.contains("form-success-close")) {
        modal.classList.remove("open");
      }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.remove("open"); });
  }
})();
