/* Animated landing page. Load after script.js */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;

  const css = document.createElement("style");
  css.textContent = `
  .landing{background:radial-gradient(circle at 50% 45%,#12368a,#050f2b 70%);transition:opacity .6s,transform .6s}
  .landing::before,.landing::after{display:none}
  .landing canvas{position:absolute;inset:0;width:100%;height:100%}
  .intro{position:relative;display:grid;justify-items:center;gap:1.4rem;transition:opacity .5s,transform .7s}
  .intro__logo{width:110px;height:110px;border-radius:50%;background:#fff;padding:5px;animation:pop .9s cubic-bezier(.2,1.6,.4,1) both,glow 2.5s ease-in-out infinite alternate}
  .intro h1{font-size:clamp(2.8rem,11vw,7.5rem);line-height:1;display:flex;flex-wrap:wrap;justify-content:center;column-gap:.3em}
  .word{display:flex}
  .letter{display:inline-block;color:#fff;animation:fly .8s cubic-bezier(.2,1.4,.4,1) both;transition:color .2s,transform .2s}
  .letter:hover{color:#6ea4ff;transform:translateY(-12px) rotate(-6deg)}
  .intro__role{font:600 clamp(1.1rem,3vw,1.7rem) "Sora",sans-serif;color:#b3c1e6;min-height:1.6em}
  .intro__role b{color:#6ea4ff;display:inline-block;animation:swap .5s both}
  .intro button{position:relative;overflow:hidden;border:0;border-radius:99px;padding:1.1rem 2.6rem;font:700 1.05rem "Sora",sans-serif;color:#fff;cursor:pointer;background:linear-gradient(90deg,#2468e0,#7c5cff,#22c1ee,#2468e0) 0 0/300% 100%;animation:flow 4s linear infinite;box-shadow:0 10px 40px rgba(60,124,240,.6);transition:transform .15s}
  .landing.warp .intro{opacity:0;transform:scale(2.2);pointer-events:none}
  .landing.gone{opacity:0;transform:scale(1.15);pointer-events:none}
  @keyframes fly{from{opacity:0;transform:translateY(80px) rotate(25deg) scale(.4);filter:blur(10px)}}
  @keyframes pop{from{opacity:0;transform:scale(0) rotate(-180deg)}}
  @keyframes glow{to{box-shadow:0 0 0 14px rgba(36,104,224,.25),0 0 60px #3c7cf0}}
  @keyframes swap{from{opacity:0;transform:translateY(20px);filter:blur(6px)}}
  @keyframes flow{to{background-position:300% 0}}`;
  document.head.appendChild(css);

  let i = 0;
  const name = "Ryan Jhay Silvestre".split(" ").map((w) =>
    `<span class="word">${[...w].map((c) =>
      `<span class="letter" style="animation-delay:${0.3 + i++ * 0.06}s">${c}</span>`).join("")}</span>`).join("");

  landing.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="intro">
      <img class="intro__logo" src="rtu-logo.png" alt="Rizal Technological University logo">
      <h1 aria-label="Ryan Jhay Silvestre">${name}</h1>
      <p class="intro__role">I build <b>mobile apps</b></p>
      <button type="button">Explore my work</button>
    </div>`;

  /* changing words */
  const words = ["mobile apps", "websites", "IoT systems", "real solutions"];
  const role = landing.querySelector(".intro__role");
  let w = 0;
  const timer = setInterval(() => {
    w = (w + 1) % words.length;
    role.innerHTML = `I build <b>${words[w]}</b>`;
  }, 2000);

  /* connected particles that follow the mouse */
  const cv = landing.querySelector("canvas"), g = cv.getContext("2d");
  let W, H, warp = false, raf;
  const mouse = { x: -999, y: -999 };
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  size();
  addEventListener("resize", size);
  const dots = Array.from({ length: innerWidth < 700 ? 50 : 110 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: Math.random() - 0.5, vy: Math.random() - 0.5
  }));
  const line = (a, b, alpha) => {
    g.strokeStyle = `rgba(143,176,245,${alpha})`;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  };
  function draw() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#cfe0ff";
    dots.forEach((d, n) => {
      if (warp) {                       // light-speed streaks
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
    raf = requestAnimationFrame(draw);
  }
  draw();

  const button = landing.querySelector("button");
  landing.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  button.addEventListener("pointermove", (e) => {   // magnetic button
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
      finish();                         // from script.js
    }, 1400);
  });
})();
