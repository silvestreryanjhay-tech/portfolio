/* Galaxy landing background + new contact design. Load LAST */
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = document.createElement("style");
  css.textContent = `
  .landing .galaxy{z-index:0}
  .landing canvas:not(.galaxy){opacity:.45}
  .orbit{position:relative;width:300px;height:300px;justify-self:center}
  .orbit__core{position:absolute;inset:90px;border-radius:50%;display:grid;place-items:center;font:700 1.15rem "Sora",sans-serif;background:radial-gradient(circle at 30% 30%,#8fd8ff,#2468e0 45%,#3b1d8f);box-shadow:0 0 60px rgba(110,170,255,.8)}
  .orbit__ring{position:absolute;inset:20px;border-radius:50%;border:1px dashed rgba(255,255,255,.45);animation:turn 18s linear infinite}
  .orbit__ring a{position:absolute;width:58px;height:58px;margin:-29px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#081a44;font:700 .8rem "Sora",sans-serif;text-decoration:none;animation:turn 18s linear infinite reverse}
  .orbit:hover .orbit__ring,.orbit:hover a,.orbit:focus-within .orbit__ring,.orbit:focus-within a{animation-play-state:paused}
  @keyframes turn{to{transform:rotate(360deg)}}`;
  document.head.appendChild(css);

  /* contact: replace the photo with orbiting links */
  const photo = document.querySelector(".contact .photo-frame");
  if (photo) {
    const orbit = document.createElement("div");
    orbit.className = "orbit";
    orbit.innerHTML = `
      <div class="orbit__core">Say hi 👋</div>
      <div class="orbit__ring">
        <a style="left:50%;top:0" href="mailto:silvestreryanjhay@gmail.com">Email</a>
        <a style="left:100%;top:50%" href="https://instagram.com/silvestreryy" target="_blank" rel="noopener">IG</a>
        <a style="left:50%;top:100%" href="https://www.facebook.com/ryanjhay.xx" target="_blank" rel="noopener">FB</a>
        <a style="left:0;top:50%" href="https://github.com/silvestreryanjhay-tech" target="_blank" rel="noopener">GitHub</a>
      </div>`;
    photo.replaceWith(orbit);
  }

  /* landing: spinning spiral galaxy */
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;
  const cv = document.createElement("canvas");
  cv.className = "galaxy";
  cv.setAttribute("aria-hidden", "true");
  landing.prepend(cv);
  const g = cv.getContext("2d");
  const colors = ["#ffffff", "#8fd8ff", "#6ea4ff", "#b794ff", "#ffb3e6"];
  const stars = Array.from({ length: innerWidth < 700 ? 1200 : 2800 }, (_, i) => {
    const d = Math.pow(Math.random(), 1.6);               // more stars near the center
    return {
      d,
      a: (i % 4) * (Math.PI / 2) + d * 5 + (Math.random() - 0.5) * 0.7,  // 4 spiral arms
      s: Math.random() * 1.8 + 0.4,
      c: colors[Math.floor(Math.random() * colors.length)]
    };
  });

  function draw(t) {
    if (landing.hidden) return;                           // stop after entering
    if (cv.width !== innerWidth || cv.height !== innerHeight) {
      cv.width = innerWidth;
      cv.height = innerHeight;
    }
    g.clearRect(0, 0, cv.width, cv.height);
    const cx = cv.width / 2, cy = cv.height / 2;
    const R = Math.max(cv.width, cv.height) * 0.6;
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.45);
    glow.addColorStop(0, "rgba(140,120,255,.45)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, cv.width, cv.height);
    stars.forEach((p) => {
      const a = p.a + (still ? 0 : t * 0.00008 * (1.6 - p.d));
      g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.001 + p.a * 7));  // twinkle
      g.fillStyle = p.c;
      g.fillRect(cx + Math.cos(a) * p.d * R, cy + Math.sin(a) * p.d * R * 0.55, p.s, p.s);
    });
    g.globalAlpha = 1;
    if (!still) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
/* Galaxy colors: nebula clouds and shooting stars */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;

  const css = document.createElement("style");
  css.textContent = `
  .landing{background:
    radial-gradient(ellipse 60% 45% at 20% 25%,rgba(168,60,255,.55),transparent 70%),
    radial-gradient(ellipse 55% 50% at 82% 70%,rgba(255,60,172,.42),transparent 70%),
    radial-gradient(ellipse 50% 40% at 75% 18%,rgba(0,200,255,.35),transparent 70%),
    radial-gradient(ellipse 70% 55% at 30% 85%,rgba(60,80,255,.45),transparent 70%),
    radial-gradient(ellipse at center,#1b0b45,#05020f 75%)}
  .landing::before{background:#9d4edd;opacity:.4}
  .landing::after{background:#ff4d9d;opacity:.3}
  .intro h1{filter:drop-shadow(0 0 22px rgba(190,120,255,.65))}
  .intro__role b{color:#ff9ee5}
  .intro button{background-image:linear-gradient(90deg,#7b2ff7,#f107a3,#00c6ff,#7b2ff7);box-shadow:0 10px 45px rgba(200,60,255,.65)}
  .shoot{position:absolute;z-index:1;width:140px;height:2px;border-radius:2px;pointer-events:none;opacity:0;
    background:linear-gradient(90deg,transparent,#c9a6ff,#fff);animation:shoot 5s ease-in infinite}
  @keyframes shoot{0%{opacity:0;transform:rotate(35deg) translateX(0)}4%{opacity:1}18%,100%{opacity:0;transform:rotate(35deg) translateX(60vmax)}}
  @media(prefers-reduced-motion:reduce){.shoot{display:none}}`;
  document.head.appendChild(css);

  [[8, 10, 0], [55, 4, 1.7], [30, 45, 3.2], [70, 30, 4.1]].forEach(([left, top, delay]) => {
    const s = document.createElement("span");
    s.className = "shoot";
    s.style.cssText = `left:${left}%;top:${top}%;animation-delay:${delay}s`;
    landing.appendChild(s);
  });
})();
