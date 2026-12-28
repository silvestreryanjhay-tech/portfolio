/* Hanging ID card for the hero. Load after script.js and pages.js */
(function () {
  const old = document.querySelector(".hero .photo-frame");
  if (!old) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = document.createElement("style");
  css.textContent = `
  .lanyard{position:relative;justify-self:center;width:280px;height:560px;margin-top:-4rem}
  .lanyard svg{position:absolute;inset:0;overflow:visible;pointer-events:none}
  .idcard{position:absolute;left:10px;top:0;width:260px;height:400px;padding:0;border:0;background:none;color:#f3f6ff;
    font:inherit;cursor:grab;touch-action:none;user-select:none;transform-origin:50% 0;perspective:1000px}
  .idcard:active{cursor:grabbing}
  .idcard__in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.5,1)}
  .idcard.is-flipped .idcard__in{transform:rotateY(180deg)}
  .idcard__side{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:.3rem;padding:34px 16px 16px;
    border-radius:20px;border:1px solid rgba(207,224,255,.45);backface-visibility:hidden;-webkit-backface-visibility:hidden;
    background:linear-gradient(160deg,#1a4fb8,#081a44 65%);box-shadow:0 30px 60px -15px rgba(36,104,224,.7);overflow:hidden}
  .idcard__side::before{content:"";position:absolute;top:12px;width:54px;height:9px;border-radius:9px;background:#050f2b}
  .idcard__side::after{content:"";position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.18) 50%,transparent 60%) 120% 0/300% 100%;transition:background-position .8s}
  .idcard:hover .idcard__side::after{background-position:-20% 0}
  .idcard__back{transform:rotateY(180deg);justify-content:center;gap:1rem}
  .idcard img{width:100%;height:270px;object-fit:cover;object-position:top;border-radius:12px;pointer-events:none}
  .idcard b{font:800 1.15rem "Sora",sans-serif}
  .idcard small{color:#b3c1e6;font-size:.85rem;line-height:1.5}
  .idcard img.idcard__logo{position:absolute;top:252px;right:22px;width:62px;height:62px;object-fit:contain;background:#fff;border-radius:50%;padding:3px}
  .idcard img.idcard__seal{width:150px;height:150px;object-fit:contain;background:#fff;border-radius:50%;padding:6px}
  @media(max-width:760px){.lanyard{order:-1;margin-top:-4rem}}`;
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "lanyard";
  box.innerHTML = `
    <svg width="280" height="560" aria-hidden="true">
      <path fill="none" stroke="#2468e0" stroke-width="18"/>
      <path fill="none" stroke="#cfe0ff" stroke-width="2" stroke-dasharray="8 8"/>
      <circle r="10" fill="#081a44" stroke="#cfe0ff" stroke-width="4"/>
    </svg>
    <button type="button" class="idcard" aria-label="ID card of Ryan Jhay Silvestre. Press to flip, drag to swing." aria-pressed="false">
      <span class="idcard__in">
        <span class="idcard__side"><img src="ryan.jpg" alt="" draggable="false"><img class="idcard__logo" src="rtu-logo.png" alt="" draggable="false"><b>Ryan Jhay Silvestre</b><small>Software developer · CpE student</small></span>
        <span class="idcard__side idcard__back"><img class="idcard__seal" src="rtu-logo.png" alt="" draggable="false"><small>Flutter apps<br>Websites<br>IoT systems</small><small>Rizal Technological University</small><small>silvestreryanjhay@gmail.com</small></span>
      </span>
    </button>`;
  old.replaceWith(box);

  const card = box.querySelector(".idcard");
  const paths = box.querySelectorAll("path"), ring = box.querySelector("circle");
  const REST = 120;                       // strap length
  let x = 0, y = REST, vx = 0, vy = 0, raf = 0, drag = null, moved = 0;

  function draw() {
    const angle = -Math.atan2(x, y + 260);
    card.style.transform = `translate(${x}px,${y}px) rotate(${angle}rad)`;
    const d = `M140 -20 Q ${140 + x * 0.2 - vx * 2} ${y * 0.6} ${140 + x} ${y + 6}`;
    paths.forEach((p) => p.setAttribute("d", d));
    ring.setAttribute("cx", 140 + x);
    ring.setAttribute("cy", y + 6);
  }
  function step() {
    raf = 0;
    if (!drag) {
      vx = (vx - x * 0.012) * 0.975;      // swing
      vy = (vy - (y - REST) * 0.045) * 0.9; // bounce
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
    const ny = Math.max(40, Math.min(260, e.clientY - drag.py));
    vx = nx - x; vy = ny - y; x = nx; y = ny;
  });
  const release = () => { drag = null; wake(); };
  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
  card.addEventListener("click", () => {
    if (moved > 6) { moved = 0; return; }   // it was a drag, not a tap
    card.setAttribute("aria-pressed", card.classList.toggle("is-flipped"));
    if (!still) { vx += 5; wake(); }
  });

  /* drop in whenever the card comes on screen after the landing page */
  const landing = document.getElementById("landing");
  let seen = false;
  function drop() {
    if (still || !seen || !landing.hidden) return;
    x = 60; y = -200; vx = vy = 0; wake();
  }
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; drop(); }).observe(box);
  new MutationObserver(drop).observe(landing, { attributes: true, attributeFilter: ["hidden"] });
  draw();
})();
