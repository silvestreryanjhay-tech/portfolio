/* Earth landing that flies to Pasig City. Load after script.js */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;
  const PASIG = [14.5764, 121.0851];

  const css = document.createElement("style");
  css.textContent = `
  .landing{background:#01030a;place-items:start center;padding-top:9vh;transition:opacity .8s}
  .landing::before,.landing::after{display:none}
  .landing canvas.earth{position:absolute;inset:0;width:100%;height:100%}
  #pasig{position:absolute;inset:0;z-index:1;opacity:0;pointer-events:none;transition:opacity .8s;background:#01030a}
  #pasig::after{content:"";position:absolute;inset:0;z-index:500;pointer-events:none;box-shadow:inset 0 0 180px 60px rgba(1,3,10,.85)}
  .intro{position:relative;z-index:2;display:grid;justify-items:center;gap:1.4rem;transition:opacity .5s;text-shadow:0 2px 20px #000}
  .intro__welcome{font-size:clamp(1.2rem,2.4vw,1.8rem);color:#b9c8e8}
  .landing .intro h1{font-size:clamp(2.8rem,min(9vw,16vh),8rem);line-height:1;font-weight:800}
  .intro__role{font-size:clamp(1.1rem,2vw,1.6rem);color:#b9c8e8}
  .intro button{padding:1.15rem 3rem;border-radius:99px;border:0;background:#fff;color:#01030a;font:700 1.15rem "Sora",sans-serif;cursor:pointer}
  .intro button:hover{background:#cfe0ff}
  .skip{position:absolute;z-index:3;right:1rem;top:1rem;display:none;padding:.5rem 1.2rem;border-radius:99px;border:1px solid rgba(255,255,255,.6);background:rgba(0,0,0,.45);color:#fff;font:600 .85rem "Sora",sans-serif;cursor:pointer}
  .trail{position:absolute;z-index:3;left:1rem;top:1rem;display:none;gap:1.2rem;font:600 .9rem "Sora",sans-serif;text-shadow:0 1px 8px #000}
  .trail i{font-style:normal;opacity:.4;padding-bottom:.3rem;border-bottom:2px solid transparent;transition:.4s}
  .trail i.on{opacity:1;border-color:#5b94f5}
  .place{position:absolute;z-index:3;left:50%;bottom:8%;transform:translate(-50%,20px);width:max-content;max-width:90%;padding:1.2rem 2rem;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(1,3,10,.75);backdrop-filter:blur(10px);opacity:0;transition:.6s}
  .place.show{opacity:1;transform:translate(-50%,0)}
  .place b{display:block;font:800 clamp(1.5rem,4vw,2.4rem) "Sora",sans-serif}
  .place span{font-size:.95rem;color:#b9c8e8}
  .pin{position:absolute;z-index:2;left:50%;top:50%;width:18px;height:18px;margin:-9px;border-radius:50%;background:#2468e0;border:3px solid #fff;opacity:0;transition:opacity .5s}
  .pin::before,.pin::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid #fff;animation:pulse 2s ease-out infinite}
  .pin::after{animation-delay:1s}
  .place.show~.pin{opacity:1}
  @keyframes pulse{from{transform:scale(.5);opacity:1}to{transform:scale(4);opacity:0}}
  .landing.go .intro{opacity:0;pointer-events:none}
  .landing.go .skip{display:block}
  .landing.go .trail{display:flex}
  .landing.gone{opacity:0;pointer-events:none}`;
  document.head.appendChild(css);

  landing.innerHTML = `
    <canvas class="earth" aria-hidden="true"></canvas>
    <div id="pasig"></div>
    <div class="intro">
      <p class="intro__welcome">Welcome to my portfolio</p>
      <h1>Ryan Jhay Silvestre</h1>
      <p class="intro__role">Software developer and Computer Engineering student</p>
      <button type="button">View my work</button>
    </div>
    <p class="place"><b>Pasig City</b><span>Metro Manila, Philippines · 14.58° N, 121.09° E</span></p>
    <div class="pin" aria-hidden="true"></div>
    <div class="trail"><i class="on">Earth</i><i>Philippines</i><i>Pasig City</i></div>
    <button type="button" class="skip">Skip</button>`;

  /* real satellite map (Leaflet + Esri imagery) */
  const mapBox = landing.querySelector("#pasig");
  let map;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
  document.head.appendChild(link);
  const lib = document.createElement("script");
  lib.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
  lib.onload = () => {
    map = L.map(mapBox, { zoomControl: false }).setView(PASIG, 5);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Imagery © Esri, Maxar, Earthstar Geographics", maxZoom: 18 }).addTo(map);
  };
  document.head.appendChild(lib);

  /* Earth */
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
          col += vec3(.25,.55,1.) * exp(-(d - 1.)*38.) * (max(dot(vec3(p/d,0.), sun),0.) + .25);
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
      const R = Math.max(W, H) * 0.75;
      const idleY = H * 0.42 - R;
      const endR = Math.min(W, H) * 0.9;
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

  /* sequence */
  const timers = [];
  let done = false;
  const wait = (ms, fn) => timers.push(setTimeout(fn, ms));
  const steps = landing.querySelectorAll(".trail i");
  const light = (n) => steps.forEach((s, i) => s.classList.toggle("on", i === n));

  function leave() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    window.scrollTo(0, 0);
    document.body.classList.add("site-in");
    landing.classList.add("gone");
    setTimeout(() => {
      cancelAnimationFrame(raf);
      if (map) map.remove();
      finish();                                              // from script.js
    }, 800);
  }

  landing.querySelector(".intro button").addEventListener("click", (e) => {
    e.target.disabled = true;
    start = performance.now();
    lonFrom = 2.11 - start * 0.000015;
    const diff = PASIG[1] * Math.PI / 180 - lonFrom;
    turn = Math.atan2(Math.sin(diff), Math.cos(diff));
    landing.classList.add("go");
    wait(2000, () => {
      if (!map) return leave();
      map.invalidateSize();
      mapBox.style.opacity = 1;
      light(1);
    });
    wait(2800, () => map.flyTo(PASIG, 14, { duration: 3.5 }));
    wait(4500, () => light(2));
    wait(5800, () => landing.querySelector(".place").classList.add("show"));
    wait(8200, leave);
  });
  landing.querySelector(".skip").addEventListener("click", leave);
})();
