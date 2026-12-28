/* Animated landing page. Load after script.js */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;

  const css = document.createElement("style");
  css.textContent = `
  .landing{background:#050b22;transition:opacity .6s,transform .6s}
  .landing::before,.landing::after{content:"";position:absolute;width:70vmax;height:70vmax;border-radius:50%;clip-path:none;filter:blur(90px);opacity:.45;animation:aurora 9s ease-in-out infinite alternate}
  .landing::before{background:#2468e0;top:-30vmax;left:-20vmax;right:auto}
  .landing::after{background:#7c3aed;bottom:-35vmax;right:-20vmax;left:auto;top:auto;animation-delay:-4s}
  .landing canvas{position:absolute;inset:0;width:100%;height:100%;z-index:1}
  .intro{position:relative;z-index:2;display:grid;justify-items:center;gap:1.5rem;transition:opacity .5s,transform .7s}
  .intro__welcome{font:600 clamp(1rem,3vw,1.5rem) "Sora",sans-serif;padding:.6rem 1.6rem;border-radius:99px;border:1px solid rgba(143,176,245,.4);background:rgba(255,255,255,.07);backdrop-filter:blur(8px);animation:drop .9s cubic-bezier(.2,1.5,.4,1) both}
  .intro h1{font-size:clamp(2.8rem,11vw,7.5rem);line-height:1.05;display:flex;flex-wrap:wrap;justify-content:center;column-gap:.3em}
  .word{display:flex}
  .letter{display:inline-block;color:#fff;animation:fly .8s cubic-bezier(.2,1.4,.4,1) both,shine 3.5s ease-in-out infinite;transition:transform .2s}
  .letter:hover{transform:translateY(-14px) rotate(-8deg) scale(1.1)}
  .intro__role{font:600 clamp(1.1rem,3vw,1.7rem) "Sora",sans-serif;color:#b3c1e6;min-height:1.6em}
  .intro__role b{color:#6ee7ff;display:inline-block;animation:swap .5s both}
  .intro button{border:0;border-radius:99px;padding:1.15rem 2.8rem;font:700 1.05rem "Sora",sans-serif;color:#fff;cursor:pointer;background:linear-gradient(90deg,#2468e0,#7c5cff,#22c1ee,#2468e0) 0 0/300% 100%;animation:flow 4s linear infinite;box-shadow:0 10px 45px rgba(100,110,255,.7);transition:transform .15s}
  .landing.warp .intro{opacity:0;transform:scale(2.2);pointer-events:none}
  .landing.gone{opacity:0;transform:scale(1.15);pointer-events:none}
  @keyframes aurora{to{transform:translate(18vmax,10vmax) scale(1.3)}}
  @keyframes drop{from{opacity:0;transform:translateY(-60px) scale(.6)}}
  @keyframes fly{from{opacity:0;transform:translateY(80px) rotate(25deg) scale(.4);filter:blur(10px)}}
  @keyframes shine{0%,70%,100%{color:#fff;text-shadow:none}35%{color:#8fd8ff;text-shadow:0 0 30px #3c7cf0}}
  @keyframes swap{from{opacity:0;transform:translateY(20px);filter:blur(6px)}}
  @keyframes flow{to{background-position:300% 0}}`;
  document.head.appendChild(css);

  let i = 0;
  const name = "Ryan Jhay Silvestre".split(" ").map((w) =>
    `<span class="word">${[...w].map((c) => {
      const n = i++;
      return `<span class="letter" style="animation-delay:${0.4 + n * 0.06}s,${2 + n * 0.1}s">${c}</span>`;
    }).join("")}</span>`).join("");

  landing.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="intro">
      <p class="intro__welcome">👋 Welcome to my portfolio</p>
      <h1 aria-label="Ryan Jhay Silvestre">${name}</h1>
      <p class="intro__role">I build <b>mobile apps</b></p>
      <button type="button">Explore my work</button>
    </div>`;

  const words = ["mobile apps", "websites", "IoT systems", "real solutions"];
  const role = landing.querySelector(".intro__role");
  let w = 0;
  const timer = setInterval(() => {
    w = (w + 1) % words.length;
    role.innerHTML = `I build <b>${words[w]}</b>`;
  }, 2000);

  /* particles that follow the mouse, plus click ripples */
  const cv = landing.querySelector("canvas"), g = cv.getContext("2d");
  let W, H, warp = false, raf, rings = [];
  const mouse = { x: -999, y: -999 };
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  size();
  addEventListener("resize", size);
  const dots = Array.from({ length: innerWidth < 700 ? 50 : 110 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: Math.random() - 0.5, vy: Math.random() - 0.5
  }));
  const line = (a, b, alpha) => {
    g.strokeStyle = `rgba(143,190,255,${alpha})`;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  };
  function draw() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#cfe0ff";
    dots.forEach((d, n) => {
      if (warp) {
        const old = { x: d.x, y: d.y };
        d.x += (d.x - W / 2) * 0.09;
        d.y += (d.y - H / 2) * 0.09;
        line(old, d, 0.9);
        return;
      }
      d.x = (d.x + d.vx + W) % W;
      d.y = (d.y + d.vy + H) % H;
      g.fillRect(d.x, d.y, 2, 2);
      for (let m = n + 1; m < dots.length; m++) {
        const dist = Math.hypot(d.x - dots[m].x, d.y - dots[m].y);
        if (dist < 120) line(d, dots[m], (1 - dist / 120) * 0.35);
      }
      const near = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (near < 180) line(d, mouse, 1 - near / 180);
    });
    rings = rings.filter((r) => r.a > 0);
    rings.forEach((r) => {
      g.strokeStyle = `rgba(110,231,255,${r.a})`;
      g.beginPath(); g.arc(r.x, r.y, r.r, 0, Math.PI * 2); g.stroke();
      r.r += 6; r.a -= 0.02;
    });
    raf = requestAnimationFrame(draw);
  }
  draw();

  const button = landing.querySelector("button");
  landing.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  landing.addEventListener("pointerdown", (e) => { rings.push({ x: e.clientX, y: e.clientY, r: 4, a: 1 }); });
  button.addEventListener("pointermove", (e) => {
    const r = button.getBoundingClientRect();
    button.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
  });
  button.addEventListener("pointerleave", () => { button.style.transform = ""; });

  button.addEventListener("click", () => {
    button.disabled = true;
    clearInterval(timer);
    warp = true;
    landing.classList.add("warp");
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.body.classList.add("site-in");
      landing.classList.add("gone");
    }, 800);
    setTimeout(() => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      finish();
    }, 1400);
  });
})();
