/* Contact section: orbiting links instead of the photo */
(function () {
  const photo = document.querySelector(".contact .photo-frame");
  if (!photo) return;
  const css = document.createElement("style");
  css.textContent = `
  .orbit{position:relative;width:300px;height:300px;justify-self:center}
  .orbit__core{position:absolute;inset:95px;border-radius:50%;background:url(https://cdn.jsdelivr.net/npm/three-globe@2.31.0/example/img/earth-blue-marble.jpg) 0 0/auto 100%;box-shadow:inset -28px -10px 36px rgba(0,0,0,.75),0 0 30px rgba(90,160,255,.7);animation:earth 30s linear infinite}
  .orbit__ring{position:absolute;inset:20px;border-radius:50%;border:1px solid rgba(255,255,255,.35);animation:turn 24s linear infinite}
  .orbit__ring a{position:absolute;width:60px;height:60px;margin:-30px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#081a44;font:700 .75rem "Sora",sans-serif;text-decoration:none;animation:turn 24s linear infinite reverse}
  .orbit:hover .orbit__ring,.orbit:hover a,.orbit:focus-within .orbit__ring,.orbit:focus-within a{animation-play-state:paused}
  @keyframes turn{to{transform:rotate(360deg)}}
  @keyframes earth{to{background-position:-220px 0}}`;
  document.head.appendChild(css);

  const orbit = document.createElement("div");
  orbit.className = "orbit";
  orbit.innerHTML = `
    <div class="orbit__core" aria-hidden="true"></div>
    <div class="orbit__ring">
      <a style="left:50%;top:0" href="mailto:silvestreryanjhay@gmail.com">Email</a>
      <a style="left:100%;top:50%" href="https://instagram.com/silvestreryy" target="_blank" rel="noopener">IG</a>
      <a style="left:50%;top:100%" href="https://www.facebook.com/ryanjhay.xx" target="_blank" rel="noopener">FB</a>
      <a style="left:0;top:50%" href="https://github.com/silvestreryanjhay-tech" target="_blank" rel="noopener">GitHub</a>
    </div>`;
  photo.replaceWith(orbit);
})();
/* Services: clean editorial list instead of emoji cards */
(function () {
  const section = document.getElementById("services");
  if (!section) return;

  const css = document.createElement("style");
  css.textContent = `
  .svc{border-top:1px solid var(--line)}
  .svc__row{display:grid;grid-template-columns:1.1fr 1.4fr 1fr;gap:2rem;align-items:baseline;padding:2rem 0;border-bottom:1px solid var(--line);background:linear-gradient(var(--sap-300),var(--sap-300)) 0 100%/0 2px no-repeat;transition:background-size .4s}
  .svc__row:hover{background-size:100% 2px}
  .svc__row h3{font-size:clamp(1.3rem,2.2vw,1.8rem);font-weight:700}
  .svc__row p{color:#d5e0fb}
  .svc__row span{color:var(--sap-300);font-size:.95rem;text-align:right}
  .svc__also{margin-top:2.5rem;display:grid;grid-template-columns:1fr 1fr;gap:2rem}
  .svc__also h3{margin-bottom:.3rem}
  .svc__also p{color:var(--muted)}
  @media(max-width:760px){
    .svc__row,.svc__also{grid-template-columns:1fr;gap:.6rem}
    .svc__also{gap:1.5rem}
    .svc__row span{text-align:left}
  }`;
  document.head.appendChild(css);

  const main = [
    ["Mobile apps", "Cross-platform apps for Android and iOS, from idea to working build.", "Flutter"],
    ["Websites", "Responsive websites that work well on phones and desktops.", "HTML, CSS, JavaScript, Flask"],
    ["IoT systems", "Sensor-based projects connected to a mobile app.", "Arduino, ESP32, Raspberry Pi"],
    ["Backend and deployment", "Data storage, user login and hosting for your app or website.", "Firebase, Supabase, Vercel, Render"]
  ];

  section.innerHTML = `
    <div class="section-head"><h2>Services</h2><p class="lead">What I can build for you.</p></div>
    <div class="svc">
      ${main.map(([title, text, tools]) =>
        `<article class="svc__row"><h3>${title}</h3><p>${text}</p><span>${tools}</span></article>`).join("")}
    </div>
    <div class="svc__also">
      <div><h3>Technical support</h3><p>Software, setup and everyday tech problems, online or in person.</p></div>
      <div><h3>Data entry and documentation</h3><p>Excel spreadsheets, accurate data entry and technical write-ups.</p></div>
    </div>`;
})();
