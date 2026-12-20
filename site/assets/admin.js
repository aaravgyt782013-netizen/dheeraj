/* Pandex admin panel (UI demo on static hosting) — login gate + dashboard behaviors.
   NOTE: this is a front-end demo for UI review. Credentials are checked in browser
   JS and provide no real security; a production admin needs server-side auth
   (the original site's real admin is the Laravel panel on its own host). */
(function () {
  "use strict";

  const CREDENTIALS = {
    email: "admin@pandex.in",
    password: "Pandex@Admin2026"
  };

  const loginWrap = document.querySelector(".admin-login-wrap");
  const shell = document.querySelector(".admin-shell");
  const loginForm = document.getElementById("admin-login-form");
  const errorBox = document.querySelector(".admin-error");
  const card = document.querySelector(".admin-login-card");

  /* session (in-memory for this tab) */
  const params = new URLSearchParams(location.search);
  let loggedIn = sessionStorage.getItem("pandexAdmin") === "1";

  function show(view) {
    if (!loginWrap || !shell) return;
    if (view === "dashboard") {
      loginWrap.style.display = "none";
      shell.style.display = "grid";
    } else {
      loginWrap.style.display = "grid";
      shell.style.display = "none";
    }
  }
  show(loggedIn ? "dashboard" : "login");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = (loginForm.querySelector("[name=email]").value || "").trim().toLowerCase();
      const password = loginForm.querySelector("[name=password]").value || "";
      if (email === CREDENTIALS.email && password === CREDENTIALS.password) {
        sessionStorage.setItem("pandexAdmin", "1");
        loggedIn = true;
        show("dashboard");
      } else {
        if (errorBox) {
          errorBox.textContent = "Invalid email or password. Please try again.";
          errorBox.classList.add("show");
        }
        if (card) {
          card.classList.remove("shake");
          void card.offsetWidth;
          card.classList.add("shake");
        }
      }
    });
  }

  /* show/hide password */
  const peek = document.querySelector(".admin-field .peek");
  if (peek) {
    peek.addEventListener("click", () => {
      const input = peek.parentElement.querySelector("input");
      const isPwd = input.type === "password";
      input.type = isPwd ? "text" : "password";
      peek.textContent = isPwd ? "HIDE" : "SHOW";
    });
  }

  /* logout */
  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sessionStorage.removeItem("pandexAdmin");
      show("login");
    });
  });

  /* sidebar: nav switching (visual) */
  document.querySelectorAll(".admin-nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".admin-nav-item").forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      closeDrawer();
    });
  });

  /* mobile drawer */
  const sidebar = document.querySelector(".admin-sidebar");
  const overlay = document.querySelector(".admin-mobile-overlay");
  const hamb = document.querySelector(".admin-topbar .hamb");
  function closeDrawer() {
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
  }
  if (hamb) hamb.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("open");
  });
  if (overlay) overlay.addEventListener("click", closeDrawer);

  /* product search filter */
  const search = document.querySelector(".admin-search input");
  const prodTable = document.querySelector("[data-product-table]");
  if (search && prodTable) {
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      prodTable.querySelectorAll("tbody tr").forEach((tr) => {
        tr.style.display = tr.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  /* year chips on stat cards (count-up-lite) */
  document.querySelectorAll(".admin-stat .num[data-count]").forEach((el) => {
    const target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    const t0 = performance.now(), dur = 900;
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    })(t0);
  });

  /* silence unused param */
  void params;
})();
