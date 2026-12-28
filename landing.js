/* Earth to Pasig City, then a comic-style introduction. Load after script.js */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;
  const PASIG = [14.5764, 121.0851];

  const addCss = (href) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.appendChild(l);
  };
  addCss("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css");
  addCss("https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap");

  const css = document.createElement("style");
  css.textContent = `
  .landing{background:#01030a;place-items:start center;padding-top:9vh;transition:opacity .8s}
  .landing canvas.earth,#pasig,.comic{position:absolute;inset:0;width:100%;height:100%}
  #pasig{z-index:1;opacity:0;pointer-events:none;transition:opacity .8s}
  .intro{position:relative;z-index:2;display:grid;justify-items:center;gap:1.4rem;text-shadow:0 2px 20px #000;transition:opacity .5s}
  .intro p{font-size:clamp(1.1rem,2.2vw,1.6rem);color:#b9c8e8}
  .landing .intro h1{font-size:clamp(2.8rem,min(9vw,16vh),8rem);line-height:1}
  .intro button{padding:1.15rem 3rem;border-radius:99px;border:0;background:#fff;color:#01030a;font:700 1.15rem "Sora",sans-serif;cursor:pointer}
  .landing.go .intro{opacity:0;pointer-events:none}
  .landing.gone{opacity:0;pointer-events:none}

  .comic{z-index:4;display:none;overflow:auto;padding:2rem 1rem;text-align:left;
    background:
      radial-gradient(circle at 50% 50%,transparent 30%,rgba(3,10,35,.85) 100%),
      radial-gradient(rgba(255,255,255,.22) 1.6px,transparent 2px) 0 0/14px 14px,
      repeating-conic-gradient(from 0deg at 50% 50%,#1747a6 0deg 7deg,#0f3282 7deg 14deg)}
  .comic.open{display:flex;animation:wipe .7s cubic-bezier(.7,0,.2,1) both}
  .page{margin:auto;width:min(960px,100%);display:grid;grid-template-columns:repeat(12,1fr);gap:12px;padding:12px;background:#f7f4ec;color:#111;border:5px solid #111;box-shadow:14px 14px 0 #050f2b}
  .panel{position:relative;grid-column:span 5;min-height:240px;overflow:hidden;border:4px solid #111;background:#fff;opacity:0}
  .panel:nth-child(1),.panel:nth-child(4){grid-column:span 7}
  .open .panel{animation:slam .5s cubic-bezier(.2,1.3,.4,1) forwards}
  .open .panel:nth-child(1){animation-delay:.5s}
  .open .panel:nth-child(2){animation-delay:1.2s}
  .open .panel:nth-child(3){animation-delay:1.9s}
  .open .panel:nth-child(4){animation-delay:2.6s}
  .dots{background:radial-gradient(#2468e0 1.5px,transparent 2px) 0 0/10px 10px,#cfe0ff}
  .panel img{position:absolute;right:0;bottom:0;height:100%;width:48%;object-fit:cover;object-position:top;border-left:4px solid #111;filter:grayscale(1) contrast(1.35)}
  .caption{position:absolute;left:0;top:0;z-index:1;padding:.3rem .8rem;background:#ffd84d;border:solid #111;border-width:0 4px 4px 0;font:700 .9rem "Comic Neue",cursive}
  .bubble{position:absolute;left:5%;bottom:18%;max-width:46%;padding:.9rem 1.1rem;background:#fff;border:3px solid #111;border-radius:24px;font:700 1.15rem/1.35 "Comic Neue",cursive}
  .bubble::after{content:"";position:absolute;right:18px;bottom:-15px;border:12px solid transparent;border-top-color:#111;border-bottom:0;border-right:0}
  .big{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:1rem;padding:2.5rem 1.4rem 1rem;font:400 clamp(1.8rem,3.4vw,2.6rem)/1.15 "Bangers",cursive;letter-spacing:.03em}
  .big button{padding:.7rem 1.6rem;background:#2468e0;color:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;font:400 1.4rem "Bangers",cursive;letter-spacing:.05em;cursor:pointer}
  .big button:hover{transform:translate(2px,2px);box-shadow:3px 3px 0 #111}
  @keyframes wipe{from{clip-path:circle(0 at 50% 50%)}to{clip-path:circle(150% at 50% 50%)}}
  @keyframes slam{from{opacity:0;transform:scale(1.25) rotate(2deg)}to{opacity:1;transform:none}}
  @media(max-width:700px){.page .panel{grid-column:1/-1}}`;
  document.head.appendChild(css);

  landing.innerHTML = `
    <canvas class="earth" aria-hidden="true"></canvas>
    <div id="pasig"></div>
    <div class="intro">
      <p>Welcome to my portfolio</p>
      <h1>Ryan Jhay Silvestre</h1>
      <p>Software developer and Computer Engineering student</p>
      <button type="button">View my work</button>
    </div>
    <div class="comic">
      <div class="page">
        <div class="panel dots"><span class="caption">Pasig City, Philippines</span><img src="ryan.jpg" alt="Ryan Jhay Silvestre"><p class="bubble">Hi! I'm Ryan Jhay.</p></div>
        <div class="panel"><span class="caption">By day</span><div class="big">Fourth-year Computer Engineering student at RTU</div></div>
        <div class="panel dots"><span class="caption">What I build</span><img src="smart-pool.jpg" alt="Smart Pool Monitoring app"><p class="bubble">Mobile apps, websites and IoT systems.</p></div>
        <div class="panel"><span class="caption">Your turn</span><div class="big">Got an idea? Let's build it.<button type="button" class="enter-site">Open my portfolio</button></div></div>
      </div>
    </div>`;

  let map;
  const lib = document.createElement("script");
  lib.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
  lib.onload = () => {
    map = L.map(landing.querySelector("#pasig"), { zoomControl: false }).setView(PASIG, 5);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Imagery © Esri, Maxar, Earthstar Geographics", maxZoom: 18 }).addTo(map);
  };
  document.head.appendChild(lib);

  const cv = landing.querySelector("canvas.earth");
  const gl = cv.getContext("webgl");
  let raf, start = 0, lonFrom = 0, turn = 0;

  if (gl) {
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform vec2 res, c; uniform float r, lon0, tilt;
      uniform sampler2D day, night, sky;
      void main(){
        vec3 sun = normalize(vec3(-.45,.5,.75));
        vec2 p = (gl_FragCoord.xy - c) / r;
        float d = length(p);
        vec3 col = texture2D(sky, gl_FragCoord.xy / res * .6).rgb;
        if (d < 1.) {
          vec3 n = vec3(p, sqrt(1. - d*d));
          float ca = cos(tilt), sa = sin(tilt);
          vec3 m = vec3(n.x, n.y*ca + n.z*sa, n.z*ca - n.y*sa);
          vec2 uv = vec2(fract((atan(m.x, m.z) + lon0)/6.2831853 + .5), .5 - asin(clamp(m.y,-1.,1.))/3.1415927);
          float light = dot(n, sun);
          vec3 lit = texture2D(day, uv).rgb * (max(light,0.)*1.25 + .06);
          col = mix(texture2D(night, uv).rgb * 1.3, lit, smoothstep(-.15, .25, light));
          col += vec3(.25,.55,1.) * pow(1. - n.z, 2.5) * (max(light,0.) + .2);
        } else {
          col += vec3(.25,.55,1.) * exp(-(d - 1.)*38.) * .6;
        }
        gl_FragColor = vec4(col, 1.);
      }`));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const base = "https://cdn.jsdelivr.net/npm/three-globe@2.31.0/example/img/";
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    [["day", "earth-blue-marble.jpg"], ["night", "earth-night.jpg"], ["sky", "night-sky.png"]].forEach(([name, file], unit) => {
      const tex = gl.createTexture();
      const bind = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
      bind();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([2, 6, 18, 255]));
      gl.uniform1i(gl.getUniformLocation(prog, name), unit);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        let src = img;
        if (img.width > max) {
          src = document.createElement("canvas");
          src.width = max; src.height = max / 2;
          src.getContext("2d").drawImage(img, 0, 0, src.width, src.height);
        }
        bind();
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      };
      img.src = base + file;
    });

    const u = (n) => gl.getUniformLocation(prog, n);
    const uRes = u("res"), uC = u("c"), uR = u("r"), uLon = u("lon0"), uTilt = u("tilt");
    const draw = (now) => {
      const k = Math.min(devicePixelRatio || 1, 1.5);
      const W = Math.round(innerWidth * k), H = Math.round(innerHeight * k);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      let z = start ? Math.min((now - start) / 2000, 1) : 0;
      z = z * z * (3 - 2 * z);
      const R = Math.max(W, H) * 0.75, idleY = H * 0.42 - R, endR = Math.min(W, H) * 0.9;
      gl.uniform2f(uRes, W, H);
      gl.uniform2f(uC, W / 2, idleY + (H / 2 - idleY) * z);
      gl.uniform1f(uR, R + (endR - R) * z);
      gl.uniform1f(uLon, start ? lonFrom + turn * z : 2.11 - now * 0.000015);
      gl.uniform1f(uTilt, -0.877 + (PASIG[0] * Math.PI / 180 + 0.877) * z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }

  let done = false;
  function leave() {
    if (done) return;
    done = true;
    window.scrollTo(0, 0);
    document.body.classList.add("site-in");
    landing.classList.add("gone");
    setTimeout(() => {
      cancelAnimationFrame(raf);
      if (map) map.remove();
      finish();                                   // from script.js
    }, 800);
  }

  landing.querySelector(".intro button").addEventListener("click", (e) => {
    e.target.disabled = true;
    start = performance.now();
    lonFrom = 2.11 - start * 0.000015;
    const diff = PASIG[1] * Math.PI / 180 - lonFrom;
    turn = Math.atan2(Math.sin(diff), Math.cos(diff));
    landing.classList.add("go");
    setTimeout(() => {
      if (!map) return;
      map.invalidateSize();
      landing.querySelector("#pasig").style.opacity = 1;
    }, 2000);
    setTimeout(() => { if (map) map.flyTo(PASIG, 14, { duration: 3 }); }, 2800);
    setTimeout(() => landing.querySelector(".comic").classList.add("open"), 6000);
  });
  landing.querySelector(".enter-site").addEventListener("click", leave);
})();
