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
