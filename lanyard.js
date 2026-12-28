/* Hanging ID card + home layout fixes. Load after script.js and pages.js */
(function () {
  const old = document.querySelector(".hero .photo-frame");
  if (!old) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = document.createElement("style");
  css.textContent = `
  /* 1. fill the screen, footer at the bottom */
  body{display:flex;flex-direction:column;min-height:100vh}
  .footer{margin-top:auto}
  .hero.is-active{flex:1 0 auto;padding-top:0;padding-bottom:2rem}
  .marquee-wrap{flex-shrink:0}

  /* 3. bigger text */
  @media(min-width:960px){
    html{font-size:112.5%}
    :root{--gutter:max(2rem,calc((100vw - 1200px) / 2))}
    .nav__links a{font-size:1.05rem}
    .hero h1{font-size:clamp(3rem,4.6vw,4.4rem)}
    .hero .subtitle{font-size:1.25rem}
    .hero .btn{font-size:1.1rem;padding:.95rem 1.9rem}
  }

  /* 2. bigger ID card, lace starts at the nav */
  .lanyard{position:relative;justify-self:center;align-self:start;width:320px;height:560px}
  .lanyard svg{position:absolute;inset:0;overflow:visible;pointer-events:none}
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
    <svg width="320" height="560" aria-hidden="true">
      <path fill="none" stroke="#2468e0" stroke-width="20"/>
      <path fill="none" stroke="#cfe0ff" stroke-width="2" stroke-dasharray="8 8"/>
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

  /* 4. remove the plain white photo background */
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
    for (let x = 0; x < W; x++) queue.push(x);                               // top edge
    for (let y = 0; y < H * 0.6; y++) queue.push(y * W, y * W + W - 1);      // upper sides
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

  /* swing physics */
  const card = box.querySelector(".idcard");
  const paths = box.querySelectorAll("path"), ring = box.querySelector("circle");
  const REST = 80;
  let x = 0, y = REST, vx = 0, vy = 0, raf = 0, drag = null, moved = 0;

  function draw() {
    card.style.transform = `translate(${x}px,${y}px) rotate(${-Math.atan2(x, y + 280)}rad)`;
    const d = `M160 0 Q ${160 + x * 0.2 - vx * 2} ${y * 0.6} ${160 + x} ${y + 6}`;
    paths.forEach((path) => path.setAttribute("d", d));
    ring.setAttribute("cx", 160 + x);
    ring.setAttribute("cy", y + 6);
  }
  function step() {
    raf = 0;
    if (!drag) {
      vx = (vx - x * 0.012) * 0.975;
      vy = (vy - (y - REST) * 0.045) * 0.9;
      x += vx; y += vy;
    }
    draw();
    if (drag || Math.abs(x) + Math.abs(vx) + Math.abs(y - REST) + Math.abs(vy) > 0.3) wake();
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
    const nx = Math.max(-220, Math.min(220, e.clientX - drag.px));
    const ny = Math.max(30, Math.min(230, e.clientY - drag.py));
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
