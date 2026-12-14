// Christmas: a dark, glowing Christmas night. A 3D-rendered tree with the Pookie packs and gifts around it,
// shiny 3D baubles, warm fairy lights, falling snow that drifts away from your finger, surprise gifts
// that pop with confetti, and a countdown to Christmas.
// The 3D pictures live in assets/img/xmas (rendered once from a three.js scene).
// Runs only during the window below, so nothing needs removing afterwards.
// Preview any time with ?xmas=1, or hide with ?xmas=0.
(function () {
  const START = new Date("2026-12-01T00:00:00+05:30");
  const END = new Date("2027-01-01T23:59:59+05:30");
  const force = new URLSearchParams(location.search).get("xmas");
  const now = new Date();
  if (force === "0" || (force !== "1" && (now < START || now > END))) return;

  const root = document.documentElement;
  root.classList.add("xmas");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svgNS = 'xmlns="http://www.w3.org/2000/svg"';
  const IMG = "assets/img/xmas/";
  const CONFETTI = ["#E23B3B", "#F2C14E", "#1F8A72", "#FF5FA2", "#FFFFFF", "#FFE7A3"];

  // Warm glass fairy lights, each bulb shaded like a little 3D globe
  const BULBS = [["#FF6B6B", "#B31217"], ["#FFE38A", "#D99A00"], ["#7FE0B4", "#127A55"], ["#FF9CC8", "#D61F69"], ["#9CCBFF", "#2A6FD1"]];
  function stringLights(width, drop) {
    const swag = width < 600 ? 130 : 190;
    const size = width < 600 ? 1.3 : 1.6;
    const n = Math.max(2, Math.round(width / swag));
    const w = width / n;
    let defs = "", wire = "", bulbs = "", k = 0;
    BULBS.forEach(([hi, lo], i) => {
      defs += `<radialGradient id="xb${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></radialGradient>`;
    });
    for (let i = 0; i < n; i++) {
      const x0 = i * w, x1 = x0 + w, cx = x0 + w / 2;
      wire += `<path d="M${x0.toFixed(1)} 3 Q${cx.toFixed(1)} ${drop * 2} ${x1.toFixed(1)} 3" fill="none" stroke="#0E3B22" stroke-width="1.8"/>`;
      for (let t = 0.1; t < 0.95; t += 0.16) {
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) * (1 - t) * 3 + 2 * (1 - t) * t * drop * 2 + t * t * 3;
        const c = k % BULBS.length;
        bulbs += `<g class="xbulb b${k % 3}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size})">
          <circle cy="9" r="10" fill="${BULBS[c][0]}" class="xbulb__halo"/>
          <rect x="-2.2" y="-1" width="4.4" height="4" rx="1" fill="#1B3A28"/>
          <path d="M0 3 C4.5 5 5 11 0 15 C-5 11 -4.5 5 0 3Z" fill="url(#xb${c})"/>
        </g>`;
        k++;
      }
    }
    return `<svg ${svgNS} viewBox="0 0 ${width} ${drop + 34}" width="${width}" height="${drop + 34}" aria-hidden="true"><defs>${defs}</defs>${wire}${bulbs}</svg>`;
  }

  // ---------- confetti and speech bubbles ----------
  function confetti(x, y, n = 28) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      c.className = "xconfetti";
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const v = 80 + Math.random() * 120;
      c.style.cssText = `left:${x}px;top:${y}px;background:${CONFETTI[i % CONFETTI.length]};` +
        `--dx:${(Math.cos(a) * v).toFixed(0)}px;--dy:${(Math.sin(a) * v).toFixed(0)}px;--fall:${(60 + Math.random() * 90).toFixed(0)}px;` +
        `--rot:${((Math.random() - 0.5) * 720).toFixed(0)}deg;${i % 3 ? "" : "border-radius:50%;"}`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1300);
    }
  }
  function say(el, text) {
    let b = el.querySelector(".xbubble");
    if (!b) { b = document.createElement("span"); b.className = "xbubble"; b.setAttribute("role", "status"); el.appendChild(b); }
    b.textContent = text;
    b.classList.remove("is-on"); void b.offsetWidth; b.classList.add("is-on");
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("is-on"), 2600);
  }
  const pick = (list) => list[(Math.random() * list.length) | 0];
  const GIFT_LINES = ["You deserve comfy days 💗", "Ho ho ho! Stay cosy 🎅", "Treat yourself, pookie ✨", "Cocoa, blankets, Pookie ☕", "Gift a friend some comfort 🎁", "Soft days ahead ❄️"];

  // ---------- falling snow over the whole page; flakes drift away from your finger or mouse ----------
  function snow() {
    const canvas = document.createElement("canvas");
    canvas.className = "snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, flakes = [], raf = 0, t0 = 0, px = -999, py = -999;

    // one soft, glowing flake drawn once and stamped many times
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sg = sprite.getContext("2d");
    const grad = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(.35, "rgba(255,255,255,.9)");
    grad.addColorStop(.6, "rgba(255,245,250,.25)"); grad.addColorStop(1, "rgba(255,255,255,0)");
    sg.fillStyle = grad; sg.fillRect(0, 0, 64, 64);

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(W < 600 ? 70 : 140, Math.round((W * H) / 9000));
      flakes = Array.from({ length: count }, () => make(Math.random() * H));
      if (calm) draw(0);
    }
    function make(y) {
      const z = Math.random();               // depth: near flakes are bigger, faster and a little blurred
      return {
        x: Math.random() * W, y, z,
        r: 2 + z * z * 7,
        vy: 0.35 + z * 1.1,
        sway: Math.random() * Math.PI * 2, swaySpeed: 0.006 + Math.random() * 0.01,
        crystal: z > 0.55 && z < 0.8 && Math.random() < .5, rot: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.012,
      };
    }
    function crystal(f) {
      ctx.save();
      ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      ctx.beginPath();
      const L = f.r * 1.6;
      for (let i = 0; i < 6; i++) {
        ctx.moveTo(0, 0); ctx.lineTo(0, -L);
        ctx.moveTo(0, -L * 0.55); ctx.lineTo(L * 0.28, -L * 0.8);
        ctx.moveTo(0, -L * 0.55); ctx.lineTo(-L * 0.28, -L * 0.8);
        ctx.rotate(Math.PI / 3);
      }
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        if (!calm) {
          f.sway += f.swaySpeed * dt;
          f.y += f.vy * dt;
          f.x += Math.sin(f.sway) * 0.45 * dt;
          f.rot += f.spin * dt;
          const dx = f.x - px, dy = f.y - py, d2 = dx * dx + dy * dy;
          if (d2 < 9000 && d2 > 1) {
            const d = Math.sqrt(d2), k = (95 - d) / 95 * 2.4 * dt;
            f.x += (dx / d) * k; f.y += (dy / d) * k;
          }
          if (f.y > H + 20) Object.assign(f, make(-20));
          if (f.x > W + 20) f.x = -20; else if (f.x < -20) f.x = W + 20;
        }
        ctx.globalAlpha = f.z > .85 ? .55 : .5 + f.z * .5;
        if (f.crystal) crystal(f);
        else { const s = f.r * 2.4; ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s); }
      }
      ctx.globalAlpha = 1;
    }
    function frame(t) {
      const dt = t0 ? Math.min(3, (t - t0) / 16.7) : 1;
      t0 = t;
      draw(dt);
      raf = document.hidden ? 0 : requestAnimationFrame(frame);
    }
    resize();
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
    if (!calm) {
      addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
      addEventListener("pointerdown", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
      document.addEventListener("pointerleave", () => { px = py = -999; });
      addEventListener("touchend", () => setTimeout(() => { px = py = -999; }, 400), { passive: true });
      raf = requestAnimationFrame(frame);
      document.addEventListener("visibilitychange", () => { if (!document.hidden && !raf) { t0 = 0; raf = requestAnimationFrame(frame); } });
    }
  }

  // Snow lying on top of something: a wavy white band
  function drift(cls) {
    const d = document.createElement("div");
    d.className = "xdrift " + cls;
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<svg ${svgNS} viewBox="0 0 1200 40" preserveAspectRatio="none"><defs><linearGradient id="xsg-${cls}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3ECF7"/></linearGradient></defs><path d="M0 40 V18 Q60 2 130 14 T270 12 T420 16 T560 8 T700 16 T850 10 T990 16 T1120 8 T1200 14 V40Z" fill="url(#xsg-${cls})"/></svg>`;
    return d;
  }

  // ---------- place them ----------
  // Countdown to Christmas in the top bar (India time)
  const announce = document.querySelector(".announce");
  if (announce) {
    const ist = new Date(Date.now() + 330 * 60000);                 // shift so UTC fields read as IST
    const today = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
    const sleeps = Math.round((Date.UTC(2026, 11, 25) - today) / 86400000);
    const tag = sleeps > 1 ? `${sleeps} sleeps to Christmas` : sleeps === 1 ? "Christmas Eve!" : sleeps === 0 ? "Merry Christmas!" : "Happy holidays!";
    const line = sleeps > 0 ? "Santa's on his way 🛷 Cosy days, comfy pads, from all of us at&nbsp;Pookie&nbsp;🎄"
      : sleeps === 0 ? "Wishing you a warm and joyful Christmas from all of us at&nbsp;Pookie&nbsp;🎄"
      : "Cosy days, comfy pads. Here's to a happy New Year from all of us at&nbsp;Pookie&nbsp;✨";
    announce.setAttribute("href", "#pads");
    announce.innerHTML = `<span class="announce__tag">${tag}</span><span>${line}</span><span class="announce__cta">Shop pads</span>`;
  }

  const nav = document.querySelector(".nav");
  if (nav) {
    const lights = document.createElement("div");
    lights.className = "xlights";
    lights.setAttribute("aria-hidden", "true");
    let lastW = 0;
    const fill = () => {
      if (innerWidth === lastW) return;
      lastW = innerWidth;
      lights.innerHTML = stringLights(innerWidth, innerWidth < 600 ? 18 : 26);
    };
    fill();
    let t;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(fill, 200); });
    nav.prepend(lights);
  }

  const hero = document.querySelector(".hero");
  if (hero) {
    hero.insertAdjacentHTML("afterbegin", `<div class="xbokeh" aria-hidden="true"></div>`);
    hero.insertAdjacentHTML("beforeend",
      `<img class="xbauble xbauble--a" src="${IMG}bauble-red.webp" width="120" height="310" alt="" aria-hidden="true">
       <img class="xbauble xbauble--b" src="${IMG}bauble-gold.webp" width="120" height="310" alt="" aria-hidden="true">
       <img class="xbauble xbauble--c" src="${IMG}bauble-pink.webp" width="120" height="310" alt="" aria-hidden="true">`);
    hero.appendChild(drift("xdrift--hero"));
  }

  const copy = document.querySelector(".hero__copy");
  if (copy) {
    const sticker = document.createElement("p");
    sticker.className = "xmas-sticker";
    sticker.innerHTML = `<span class="xmas-sticker__bell" aria-hidden="true">🔔</span> Merry Christmas, pookie!`;
    copy.prepend(sticker);
  }

  // The tree, with the Pookie packs (already in the hero) and two surprise gifts around its base
  const art = document.querySelector(".hero__art");
  if (art) {
    art.insertAdjacentHTML("afterbegin",
      `<span class="xglow" aria-hidden="true"></span>
       <img class="xtree" src="${IMG}tree-900.webp" srcset="${IMG}tree-520.webp 520w, ${IMG}tree-900.webp 900w" sizes="(min-width: 900px) 40vw, 80vw" width="900" height="1187" alt="" aria-hidden="true">
       <span class="xsnowbed" aria-hidden="true"></span>`);
    art.insertAdjacentHTML("beforeend",
      `<button class="xgift xgift--red" type="button" aria-label="Open a surprise gift"><img src="${IMG}gift-red.webp" width="260" height="252" alt=""></button>
       <button class="xgift xgift--green" type="button" aria-label="Open a surprise gift"><img src="${IMG}gift-green.webp" width="260" height="250" alt=""></button>`);
    art.querySelectorAll(".xgift").forEach((g) => {
      g.addEventListener("click", () => {
        g.classList.remove("is-open"); void g.offsetWidth; g.classList.add("is-open");
        const r = g.getBoundingClientRect();
        confetti(r.left + r.width / 2, r.top + r.height * 0.25);
        say(g, pick(GIFT_LINES));
        setTimeout(() => g.classList.remove("is-open"), 900);
      });
    });
  }

  // A small snowflake beside a few headings
  const flake = `<svg ${svgNS} class="xflake" viewBox="-12 -12 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2" stroke-linecap="round">${
    [0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0 -10V10M-3 -7L0 -4L3 -7M-3 7L0 4L3 7"/></g>`).join("")}</g></svg>`;
  for (const sel of [".pads .section-title", ".why .section-title", ".reviews .section-title", ".club .section-title", ".gallery .section-title"]) {
    const el = document.querySelector(sel);
    if (el) el.insertAdjacentHTML("beforeend", ` ${flake}`);
  }

  const footer = document.querySelector(".footer");
  if (footer) footer.prepend(drift("xdrift--footer"));

  snow();

  // ---------- tap: a little burst of sparkles ----------
  if (calm) return;
  const colors = ["#FFFFFF", "#F2C14E", "#FF6B6B", "#7FE0B4", "#FF9CC8"];
  let last = 0;
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input, textarea, select, dialog, .basket, .xgift")) return;
    const now = performance.now();
    if (now - last < 120) return;
    last = now;
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("span");
      s.className = "xspark";
      s.textContent = i % 2 ? "❄" : "✦";
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const d = 34 + Math.random() * 38;
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;color:${colors[i % colors.length]}`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }, { passive: true });
})();
