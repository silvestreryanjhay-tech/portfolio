/* Realistic Earth landing page. Load after script.js */
(function () {
  const landing = document.getElementById("landing");
  if (!landing || landing.hidden) return;

  const css = document.createElement("style");
  css.textContent = `
  .landing{background:#01030a;place-items:start center;padding-top:14vh;transition:opacity .8s}
  .landing::before,.landing::after{display:none}
  .landing canvas{position:absolute;inset:0;width:100%;height:100%}
  .intro{position:relative;display:grid;justify-items:center;gap:1.1rem;transition:opacity .5s;animation:rise 1.4s ease-out both;text-shadow:0 2px 20px #000}
  .intro__welcome{font-size:clamp(1rem,2.4vw,1.35rem);color:#b9c8e8}
  .intro h1{font-size:clamp(2.4rem,7vw,5rem);line-height:1.08;font-weight:700}
  .intro__role{color:#b9c8e8}
  .intro button{margin-top:.6rem;padding:.9rem 2.2rem;border-radius:99px;border:1px solid rgba(255,255,255,.6);background:rgba(0,0,0,.35);color:#fff;font:600 1rem "Sora",sans-serif;cursor:pointer;transition:background .25s,color .25s}
  .intro button:hover{background:#fff;color:#01030a}
  .landing.go .intro{opacity:0}
  .landing.gone{opacity:0;pointer-events:none}`;
  document.head.appendChild(css);

  landing.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="intro">
      <p class="intro__welcome">Welcome to my portfolio</p>
      <h1>Ryan Jhay Silvestre</h1>
      <p class="intro__role">Software developer and Computer Engineering student</p>
      <button type="button">View my work</button>
    </div>`;

  const cv = landing.querySelector("canvas");
  const gl = cv.getContext("webgl");
  let raf, zoomStart = 0;

  if (gl) {
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER,
      "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform vec2 res, c; uniform float r, t;
      uniform sampler2D day, night, sky;
      void main(){
        vec3 sun = normalize(vec3(-.6,.5,.62));
        vec2 p = (gl_FragCoord.xy - c) / r;
        float d = length(p);
        vec3 col = texture2D(sky, gl_FragCoord.xy / res * .6).rgb;
        if (d < 1.) {
          vec3 n = vec3(p, sqrt(1. - d*d));
          vec3 m = vec3(n.x, n.y*.64 - n.z*.77, n.y*.77 + n.z*.64);
          float lon = atan(m.x, m.z) + 2.11 - t*.015;
          float lat = asin(clamp(m.y, -1., 1.));
          vec2 uv = vec2(fract(lon/6.2831853 + .5), .5 - lat/3.1415927);
          float light = dot(n, sun);
          vec3 lit = texture2D(day, uv).rgb * (max(light,0.)*1.25 + .04);
          vec3 dark = texture2D(night, uv).rgb * 1.3;
          col = mix(dark, lit, smoothstep(-.15, .25, light));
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
    [["day", "earth-blue-marble.jpg", [20,60,120]], ["night", "earth-night.jpg", [0,0,0]], ["sky", "night-sky.png", [1,3,10]]]
      .forEach(([name, file, rgb], unit) => {
        const tex = gl.createTexture();
        const bind = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
        bind();
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...rgb, 255]));
        gl.uniform1i(gl.getUniformLocation(prog, name), unit);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          let src = img;
          if (img.width > max) {            // shrink for older phones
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
    const uRes = u("res"), uC = u("c"), uR = u("r"), uT = u("t");
    const draw = (now) => {
      const k = Math.min(devicePixelRatio || 1, 1.5);
      const W = Math.round(innerWidth * k), H = Math.round(innerHeight * k);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      const z = zoomStart ? Math.min((now - zoomStart) / 1400, 1) : 0;
      const R = Math.max(W, H) * 0.62, top = H * 0.36;
      gl.uniform2f(uRes, W, H);
      gl.uniform2f(uC, W / 2, top - R + z * z * H * 0.4);
      gl.uniform1f(uR, R * (1 + z * z * 1.6));
      gl.uniform1f(uT, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }

  const button = landing.querySelector("button");
  button.addEventListener("click", () => {
    button.disabled = true;
    zoomStart = performance.now();          // fly toward Earth
    landing.classList.add("go");
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.body.classList.add("site-in");
      landing.classList.add("gone");
    }, 1100);
    setTimeout(() => { cancelAnimationFrame(raf); finish(); }, 1900);
  });
})();
