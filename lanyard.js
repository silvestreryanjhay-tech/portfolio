/* Hanging ID card with a pullable lace. Load after script.js and pages.js */
(function () {
  const old = document.querySelector(".hero .photo-frame");
  if (!old) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = document.createElement("style");
  css.textContent = `
  body{display:flex;flex-direction:column;min-height:100vh}
  .footer{margin-top:auto}
  .hero.is-active{flex:1 0 auto;padding-top:0;padding-bottom:2rem}
  .marquee-wrap{flex-shrink:0}
  @media(min-width:960px){
    html{font-size:112.5%}
    :root{--gutter:max(2rem,calc((100vw - 1200px) / 2))}
    .nav__links a{font-size:1.05rem}
    .hero h1{font-size:clamp(3rem,4.6vw,4.4rem)}
    .hero .subtitle{font-size:1.25rem}
    .hero .btn{font-size:1.1rem;padding:.95rem 1.9rem}
  }
  .lanyard{position:relative;justify-self:center;align-self:start;width:320px;height:600px}
  .lanyard svg{position:absolute;inset:0;overflow:visible;pointer-events:none}
  .lanyard .grab{pointer-events:stroke;cursor:grab;touch-action:none}
  .idcard{position:absolute;left:10px;top:0;width:300px;height:450px;padding:0;border:0;background:none;color:#f3f6ff;font:inherit;cursor:grab;touch-action:none;user-select:none;transform-origin:50% 0;perspective:1000px}
  .idcard:active{cursor:grabbing}
  .idcard__in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.5,1)}
  .idcard.is-flipped .idcard__in{transform:rotateY(180deg)}
  .idcard__side{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:32px 18px 16px;border-radius:22px;border:1px solid rgba(207,224,255,.45);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(160deg,#1a4fb8,#081a44 65%);box-shadow:0 30px 60px -15px rgba(36,104,224,.7)}
  .idcard__side::before{content:"";position:absolute;top:12px;width:56px;height:9px;border-radius:9px;background:#050f2b}
  .idcard__back{transform:rotateY(180deg);justify-content:center;gap:1.1rem}
  .idcard__school{display:flex;align-items:center;gap:.6rem;text-align:left;font:600 .75rem/1.3 "Sora",sans-serif}
  .idcard__school img{width:46px;height:46px;object-fit:contain;background:#fff;border-radius:50%;padding:2px}
  .idcard__photo{width:100%;height:290px;object-fit:cover;object-position:top;border-radius:14px;background:linear-gradient(180deg,#2f6fe0,#0c2459);pointer-events:none}
  .idcard b{font:800 1.3rem "Sora",sans-serif}
  .idcard small{color:#c4d2f5;font-size:.85rem;line-height:1.6}
  .idcard__seal{width:150px;height:150px;object-fit:contain;background:#fff;border-radius:50%;padding:6px}
  @media(max-width:760px){.lanyard{order:-1}}`;
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "lanyard";
  box.innerHTML = `
    <svg width="320" height="600" aria-hidden="true">
      <path class="strap" fill="none" stroke="#2468e0" stroke-width="20"/>
      <path class="strap" fill="none" stroke="#cfe0ff" stroke-width="2" stroke-dasharray="8 8"/>
      <path class="strap grab" fill="none" stroke="transparent" stroke-width="44"/>
      <circle r="11" fill="#081a44" stroke="#cfe0ff" stroke-width="4"/>
    </svg>
    <button type="button" class="idcard" aria-label="ID card of Ryan Jhay Silvestre. Press to flip, drag to swing." aria-pressed="false">
      <span class="idcard__in">
        <span class="idcard__side">
          <span class="idcard__school"><img src="rtu-logo.png" alt="" draggable="false"><span>Rizal Technological<br>University</span></span>
          <img class="idcard__photo" src="ryan.jpg" alt="" draggable="false">
          <b>Ryan Jhay Silvestre</b><small>Software developer · CpE student</small>
        </span>
        <span class="idcard__side idcard__back">
          <img class="idcard__seal" src="rtu-logo.png" alt="" draggable="false">
          <small>Flutter apps<br>Websites<br>IoT systems</small><small>silvestreryanjhay@gmail.com</small>
        </span>
      </span>
    </button>`;
  old.replaceWith(box);

  /* remove the plain white photo background */
  const photo = box.querySelector(".idcard__photo");
  const source = new Image();
  source.onload = () => {
    const W = Math.min(600, source.width), H = Math.round(source.height * W / source.width);
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.drawImage(source, 0, 0, W, H);
    const data = g.getImageData(0, 0, W, H), p = data.data;
    const seen = new Uint8Array(W * H), queue = [];
    for (let i = 0; i < W; i++) queue.push(i);
    for (let j = 0; j < H * 0.6; j++) queue.push(j * W, j * W + W - 1);
    while (queue.length) {
      const n = queue.pop();
      if (n < 0 || n >= W * H || seen[n]) continue;
      seen[n] = 1;
      const r = p[n * 4], gr = p[n * 4 + 1], b = p[n * 4 + 2];
      if (Math.min(r, gr, b) < 165 || Math.max(r, gr, b) - Math.min(r, gr, b) > 45) continue;
      p[n * 4 + 3] = 0;
      if (n % W > 0) queue.push(n - 1);
      if (n % W < W - 1) queue.push(n + 1);
      queue.push(n - W, n + W);
    }
    g.putImageData(data, 0, 0);
    photo.src = cv.toDataURL();
  };
  source.src = "ryan.jpg";

  /* physics: the card swings, the lace bends */
  const card = box.querySelector(".idcard"), grab = box.querySelector(".grab");
  const straps = box.querySelectorAll(".strap"), ring = box.querySelector("circle");
  const REST = 135;                       // lace length: bigger = longer
  let x = 0, y = REST, vx = 0, vy = 0;    // card
  let bx = 0, by = 0, bvx = 0, bvy = 0;   // lace bend
  let raf = 0, drag = null, pull = null, moved = 0;
  const limit = (v, min, max) => Math.max(min, Math.min(max, v));

  function draw() {
    card.style.transform = `translate(${x}px,${y}px) rotate(${-Math.atan2(x, y + 280)}rad)`;
    const d = `M160 0 Q ${160 + x / 2 + bx * 2 - vx * 2} ${(y + 6) / 2 + by * 2} ${160 + x} ${y + 6}`;
    straps.forEach((s) => s.setAttribute("d", d));
    ring.setAttribute("cx", 160 + x);
    ring.setAttribute("cy", y + 6);
  }
  function step() {
    raf = 0;
    if (!drag) {
      vx = (vx - (x - bx * 0.4) * 0.012) * 0.975;
      vy = (vy - (y - REST) * 0.045) * 0.9;
      x += vx; y += vy;
    }
    if (!pull) {
      bvx = (bvx - bx * 0.09) * 0.9;
      bvy = (bvy - by * 0.09) * 0.9;
      bx += bvx; by += bvy;
    }
    draw();
    const energy = Math.abs(x) + Math.abs(vx) + Math.abs(y - REST) + Math.abs(vy) +
      Math.abs(bx) + Math.abs(by) + Math.abs(bvx) + Math.abs(bvy);
    if (drag || pull || energy > 0.4) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(step); }

  card.addEventListener("pointerdown", (e) => {
    card.setPointerCapture(e.pointerId);
    drag = { px: e.clientX - x, py: e.clientY - y, sx: e.clientX, sy: e.clientY };
    moved = 0; vx = vy = 0; wake();
  });
  card.addEventListener("pointermove", (e) => {
    if (!drag) return;
    moved = Math.max(moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
    const nx = limit(e.clientX - drag.px, -220, 220), ny = limit(e.clientY - drag.py, 50, 280);
    vx = nx - x; vy = ny - y; x = nx; y = ny;
  });
  const release = () => { drag = null; wake(); };
  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
  card.addEventListener("click", () => {
    if (moved > 6) { moved = 0; return; }
    card.setAttribute("aria-pressed", card.classList.toggle("is-flipped"));
    if (!still) { vx += 5; wake(); }
  });

  grab.addEventListener("pointerdown", (e) => {
    grab.setPointerCapture(e.pointerId);
    pull = { sx: e.clientX - bx, sy: e.clientY - by };
    wake();
  });
  grab.addEventListener("pointermove", (e) => {
    if (!pull) return;
    bx = limit(e.clientX - pull.sx, -150, 150);
    by = limit(e.clientY - pull.sy, -60, 90);
    wake();
  });
  const letGo = () => { if (pull) vx += bx * 0.05; pull = null; wake(); };
  grab.addEventListener("pointerup", letGo);
  grab.addEventListener("pointercancel", letGo);

  /* drop in after the landing page */
  const landing = document.getElementById("landing");
  let visible = false;
  function drop() {
    if (still || !visible || !landing.hidden) return;
    x = 60; y = -200; vx = vy = 0; wake();
  }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; drop(); }).observe(box);
  new MutationObserver(drop).observe(landing, { attributes: true, attributeFilter: ["hidden"] });
  draw();
})();
/* RTU-style lanyard: V straps, printed text, logo clip */
(function () {
  const svg = document.querySelector(".lanyard svg");
  if (!svg) return;
  const source = svg.querySelector(".strap");
  const grab = svg.querySelector(".grab");
  const ring = svg.querySelector("circle");
  svg.querySelectorAll(".strap:not(.grab)").forEach((s) => (s.style.display = "none"));

  const make = (tag, attrs, parent = svg) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.appendChild(el);
    return el;
  };

  const straps = [0, 1].map((i) => {
    const path = make("path", { id: "rtu" + i, fill: "none", stroke: "#0b0b0d", "stroke-width": 26 });
    const text = make("text", { fill: "#fff", "font-size": 10, "font-weight": 700, "letter-spacing": 1,
      "font-family": "Sora, Arial, sans-serif", "dominant-baseline": "central", "pointer-events": "none" });
    make("textPath", { href: "#rtu" + i, startOffset: i ? 34 : 6 }, text).textContent =
      "RTU  •  RIZAL TECHNOLOGICAL UNIVERSITY  •  RTU";
    return path;
  });

  const clip = make("g", { "pointer-events": "none" });
  make("rect", { x: -17, y: -62, width: 34, height: 16, rx: 3, fill: "#222" }, clip);
  make("rect", { x: -17, y: -48, width: 34, height: 4, fill: "#ffc533" }, clip);
  make("rect", { x: -13, y: -44, width: 26, height: 30, rx: 2, fill: "#0b0b0d" }, clip);
  make("circle", { cx: 0, cy: -29, r: 11, fill: "#fff" }, clip);
  make("image", { href: "rtu-logo.png", x: -10, y: -39, width: 20, height: 20 }, clip);
  make("rect", { x: -5, y: -15, width: 10, height: 12, rx: 3, fill: "#c9ced6", stroke: "#6b7280" }, clip);

  svg.appendChild(ring);                       // keep the metal ring on top
  ring.setAttribute("r", 9);
  ring.setAttribute("fill", "none");
  ring.setAttribute("stroke", "#c9ced6");
  svg.appendChild(grab);                       // both straps can be pulled

  function update() {
    const x = +ring.getAttribute("cx"), y = +ring.getAttribute("cy");
    const n = source.getAttribute("d").match(/-?[\d.]+(e-?\d+)?/g).map(Number);
    const cx = n[2], cy = n[3] - 25;           // bend point of the lace
    const left = `M 92 0 Q ${cx - 30} ${cy} ${x - 7} ${y - 56}`;
    const right = `M 228 0 Q ${cx + 30} ${cy} ${x + 7} ${y - 56}`;
    straps[0].setAttribute("d", left);
    straps[1].setAttribute("d", right);
    grab.setAttribute("d", left + " " + right);
    clip.setAttribute("transform", `translate(${x} ${y})`);
  }
  new MutationObserver(update).observe(ring, { attributes: true, attributeFilter: ["cx", "cy"] });
  update();
})();
