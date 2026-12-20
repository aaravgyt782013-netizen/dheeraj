/* Pandex Shelf Planner — interactive shelving configurator with live SVG preview */
(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const svg = $("#pl-svg");
  if (!svg) return;

  const els = {
    type: $("#pl-type"), w: $("#pl-w"), h: $("#pl-h"), d: $("#pl-d"), l: $("#pl-l"), load: $("#pl-load"),
    wv: $("#pl-w-val"), hv: $("#pl-h-val"), dv: $("#pl-d-val"), lv: $("#pl-l-val"), loadv: $("#pl-load-val"),
    cap: $("#ps-cap"), area: $("#ps-area"), foot: $("#ps-foot"), levels: $("#ps-levels"),
    name: $("#pl-match-name"), desc: $("#pl-match-desc"), view: $("#pl-view"), quote: $("#pl-quote")
  };

  const PRESETS = {
    home:      { type: 0, w: 1200, h: 1800, d: 400,  l: 4, load: 150 },
    warehouse: { type: 2, w: 2700, h: 6000, d: 1100, l: 5, load: 1000 },
    office:    { type: 0, w: 900,  h: 2100, d: 450,  l: 5, load: 100 },
    retail:    { type: 1, w: 1800, h: 2400, d: 600,  l: 4, load: 300 },
    fifo:      { type: 3, w: 2400, h: 4500, d: 1000, l: 4, load: 500 }
  };

  function vals() {
    return {
      w: +els.w.value, h: +els.h.value, d: +els.d.value, l: +els.l.value, load: +els.load.value,
      type: els.type.value.split("|")
    };
  }

  /* ---------- SVG drawing ---------- */
  const VW = 640, VH = 430;
  const PAD = { t: 46, b: 60, l: 70, r: 90 };

  function draw() {
    const v = vals();
    const availW = VW - PAD.l - PAD.r, availH = VH - PAD.t - PAD.b;
    const scale = Math.min(availW / v.w, availH / v.h);
    const rw = v.w * scale, rh = v.h * scale;
    const x0 = PAD.l + (availW - rw) / 2, y0 = PAD.t + (availH - rh) / 2;
    const bar = Math.max(7, Math.min(13, rw * 0.045));
    const shelfH = Math.max(7, bar * 0.85);

    let s = "";
    /* floor shadow */
    s += `<ellipse cx="${x0 + rw / 2}" cy="${y0 + rh + 12}" rx="${rw / 2 + 26}" ry="11" fill="rgba(0,0,0,.38)"/>`;
    /* depth hint (offset copy of top shelf) */
    const dx = v.d * scale * 0.16, dy = -v.d * scale * 0.11;
    s += `<g opacity=".26" transform="translate(${dx},${dy})">
      <rect x="${x0}" y="${y0}" width="${bar}" height="${rh}" rx="3" fill="#6c8fff"/>
      <rect x="${x0 + rw - bar}" y="${y0}" width="${bar}" height="${rh}" rx="3" fill="#6c8fff"/>
      <rect x="${x0}" y="${y0}" width="${rw}" height="${shelfH}" rx="3" fill="#8fb0ff"/>
    </g>`;
    /* uprights */
    s += `<rect x="${x0}" y="${y0}" width="${bar}" height="${rh}" rx="3.5" fill="url(#up)"/>`;
    s += `<rect x="${x0 + rw - bar}" y="${y0}" width="${bar}" height="${rh}" rx="3.5" fill="url(#up)"/>`;
    /* feet */
    s += `<rect x="${x0 - 6}" y="${y0 + rh}" width="${bar + 12}" height="9" rx="3" fill="#42599c"/>`;
    s += `<rect x="${x0 + rw - bar - 6}" y="${y0 + rh}" width="${bar + 12}" height="9" rx="3" fill="#42599c"/>`;

    /* shelves */
    for (let i = 0; i < v.l; i++) {
      const y = y0 + (rh - shelfH) * (v.l === 1 ? 0 : i / (v.l - 1));
      s += `<rect x="${x0}" y="${y}" width="${rw}" height="${shelfH}" rx="3.5" fill="url(#sh)"/>`;
      s += `<rect x="${x0 + 3}" y="${y + shelfH - 2}" width="${rw - 6}" height="2.2" rx="1" fill="rgba(10,23,48,.28)"/>`;
      /* load blocks for character (skip top shelf) */
      if (i > 0 && i % 2 === 1) {
        const bw = Math.min(rw * 0.3, 90), bh = Math.min((rh / v.l) * 0.42, 26);
        s += `<rect x="${x0 + rw * 0.14}" y="${y - bh}" width="${bw}" height="${bh}" rx="4" fill="#ff9d80" opacity=".92"/>`;
        s += `<rect x="${x0 + rw * 0.56}" y="${y - bh}" width="${bw * 0.8}" height="${bh}" rx="4" fill="#ffd28f" opacity=".92"/>`;
      } else if (i > 0 && i % 2 === 0) {
        const bw = Math.min(rw * 0.26, 80), bh = Math.min((rh / v.l) * 0.4, 24);
        s += `<rect x="${x0 + rw * 0.3}" y="${y - bh}" width="${bw}" height="${bh}" rx="4" fill="#a5e8c6" opacity=".92"/>`;
      }
    }

    /* dimension: width (top) */
    const yTop = y0 - 24;
    s += `<g stroke="#8fb0ff" stroke-width="1.6" fill="none">
      <line x1="${x0}" y1="${yTop}" x2="${x0 + rw}" y2="${yTop}"/>
      <line x1="${x0}" y1="${yTop - 5}" x2="${x0}" y2="${yTop + 5}"/>
      <line x1="${x0 + rw}" y1="${yTop - 5}" x2="${x0 + rw}" y2="${yTop + 5}"/>
    </g>
    <rect x="${x0 + rw / 2 - 44}" y="${yTop - 22}" width="88" height="20" rx="6" fill="rgba(255,255,255,.12)"/>
    <text x="${x0 + rw / 2}" y="${yTop - 8}" text-anchor="middle" fill="#dce7ff" font-size="13" font-family="Inter,sans-serif" font-weight="700">${v.w} mm</text>`;
    /* dimension: height (right) */
    const xR = x0 + rw + 34;
    s += `<g stroke="#8fb0ff" stroke-width="1.6" fill="none">
      <line x1="${xR}" y1="${y0}" x2="${xR}" y2="${y0 + rh}"/>
      <line x1="${xR - 5}" y1="${y0}" x2="${xR + 5}" y2="${y0}"/>
      <line x1="${xR - 5}" y1="${y0 + rh}" x2="${xR + 5}" y2="${y0 + rh}"/>
    </g>
    <rect x="${xR + 8}" y="${y0 + rh / 2 - 12}" width="80" height="22" rx="6" fill="rgba(255,255,255,.12)"/>
    <text x="${xR + 14}" y="${y0 + rh / 2 + 4}" fill="#dce7ff" font-size="13" font-family="Inter,sans-serif" font-weight="700">${v.h} mm</text>`;
    /* depth label (bottom left) */
    s += `<rect x="${x0 - 4}" y="${y0 + rh + 26}" width="120" height="20" rx="6" fill="rgba(255,255,255,.12)"/>
    <text x="${x0 + 4}" y="${y0 + rh + 40}" fill="#dce7ff" font-size="12.5" font-family="Inter,sans-serif" font-weight="600">Depth ${v.d} mm · ${v.l} levels</text>`;

    /* defs */
    const defs = `<defs>
      <linearGradient id="up" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#a8c2ff"/><stop offset="1" stop-color="#5d7fe6"/>
      </linearGradient>
      <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe0ff"/>
      </linearGradient>
    </defs>`;

    svg.innerHTML = defs + s;
  }

  /* ---------- summary + links ---------- */
  function update() {
    const v = vals();
    els.wv.textContent = v.w + " mm";
    els.hv.textContent = v.h + " mm";
    els.dv.textContent = v.d + " mm";
    els.lv.textContent = String(v.l);
    els.loadv.textContent = v.load + " kg";

    const area = (v.w / 1000) * (v.d / 1000) * v.l;
    const foot = (v.w / 1000) * (v.d / 1000);
    els.cap.textContent = (v.load * v.l).toLocaleString("en-US");
    els.area.textContent = area.toFixed(1);
    els.foot.textContent = foot.toFixed(1);
    els.levels.textContent = String(v.l);

    const [href, name, desc] = v.type;
    els.name.textContent = name;
    els.desc.textContent = desc;
    els.view.setAttribute("href", href);

    const summary = `${name} — ${v.w} mm W × ${v.h} mm H × ${v.d} mm D, ${v.l} levels, ${v.load} kg/shelf (${(v.load * v.l).toLocaleString("en-US")} kg total)`;
    els.quote.setAttribute("href", "contact-us.html?setup=" + encodeURIComponent(summary));

    draw();
  }

  ["input", "change"].forEach((evt) => {
    [els.w, els.h, els.d, els.l, els.load, els.type].forEach((el) => el.addEventListener(evt, update));
  });

  document.querySelectorAll(".chip.preset").forEach((chip) => {
    chip.addEventListener("click", () => {
      const p = PRESETS[chip.dataset.preset];
      if (!p) return;
      els.type.selectedIndex = p.type;
      els.w.value = p.w; els.h.value = p.h; els.d.value = p.d; els.l.value = p.l; els.load.value = p.load;
      document.querySelectorAll(".chip.preset").forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      update();
    });
  });

  update();
})();
