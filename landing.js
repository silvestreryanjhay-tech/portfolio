/* New landing page. Load after script.js (replaces the old page-flip intro) */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;
  const css = document.createElement("style");
  css.textContent = `
  .landing{background:#081a44;text-align:left;padding:clamp(1.5rem,6vw,5rem);
    transition:transform .9s cubic-bezier(.76,0,.24,1),border-radius .9s}
  .landing::before,.landing::after{display:none}
  .landing.is-leaving{transform:translateY(-101%);border-radius:0 0 50% 50%/0 0 18% 18%;pointer-events:none}
  .gate{width:min(1050px,100%);display:grid;grid-template-columns:1.4fr 1fr;gap:3rem;align-items:center}
  .gate h1{font-size:clamp(3rem,9vw,6.5rem);line-height:1}
  .gate p{color:#b3c1e6;font-size:1.15rem;margin:1.2rem 0 2rem;max-width:34ch}
  .gate button{background:#fff;color:#081a44;border:0;border-radius:12px;padding:1rem 2rem;font:700 1rem "Sora",sans-serif;cursor:pointer}
  .gate button:hover{background:#cfe0ff}
  .gate img{width:100%;max-width:320px;justify-self:center;border-radius:50%;background:#fff;padding:10px;box-shadow:0 0 0 18px rgba(36,104,224,.25)}
  body.site-in .hero{animation:none}
  @media(max-width:760px){.gate{grid-template-columns:1fr;gap:2rem}.gate img{order:-1;max-width:150px;justify-self:start}}
  @media(prefers-reduced-motion:reduce){.landing{transition:none}}`;
  document.head.appendChild(css);

  landing.innerHTML = `
    <div class="gate">
      <div>
        <h1>Ryan Jhay Silvestre</h1>
        <p>Computer Engineering student at Rizal Technological University and software developer.</p>
        <button type="button" id="open">View my portfolio</button>
      </div>
      <img src="rtu-logo.png" alt="Rizal Technological University logo">
    </div>`;

  const button = document.getElementById("open");
  button.focus({ preventScroll: true });
  button.addEventListener("click", () => {
    button.disabled = true;
    window.scrollTo(0, 0);
    document.body.classList.add("site-in");
    landing.classList.add("is-leaving");
    setTimeout(finish, 900);   // finish() comes from script.js
  });
})();
