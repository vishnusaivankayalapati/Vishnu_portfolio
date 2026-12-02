/* Workflow section: 3D data hall (WebGL / three.js, loaded on demand) walking through the fiber-fault troubleshooting flow.
   Step names/descriptions come from FLOW in data.js. Scenario values (142.6 m, dBm, IDs, times) are illustrative examples. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const NS = "http://www.w3.org/2000/svg";
const sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = FLOW.length, pad2 = n => String(n).padStart(2, "0");
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = t => 1 - Math.pow(1 - t, 3);
const C = { a: "#22d3ee", b: "#a78bfa", r: "#f43f5e", g: "#10b981", y: "#fbbf24" };

const host = $("#wfVariants"), hooks = {};
const variant = () => { const v = el("div", "wf-v show"); host.appendChild(v); return v; };

/* ---------- shared flow controller + premium rail ---------- */
function flow(root, v, { dur = 5200, onStep, onUI }) {
  let i = -1, playing = !reduced, visible = false, started = false, t;
  const sched = () => { clearTimeout(t); if (playing) t = setTimeout(tick, i === N - 1 ? dur + 2400 : dur); };
  function tick() { if (!visible || !v.classList.contains("show") || document.hidden) return sched(); step((i + 1) % N); }
  function step(n) { i = n; onStep(i); onUI && onUI(i, playing); sched(); }
  function pause() { started = true; playing = false; clearTimeout(t); onUI && onUI(i, playing); }
  function play() { playing = true; if (i === N - 1) step(0); else { sched(); onUI && onUI(i, playing); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !started) { started = true; step(0); } }, { threshold: .3 }).observe(root);
  step(0);
  return { go: n => { pause(); step(n); }, next: () => { pause(); step((i + 1) % N); }, prev: () => { pause(); step((i - 1 + N) % N); }, toggle: () => (playing ? pause() : play()), get i() { return i; } };
}
function rail(hostEl) {
  const r = el("div", "prail"), cap = el("div", "pcap");
  r.innerHTML = `<span class="trk"></span><span class="fill"></span>` + FLOW.map((f, i) => `<button data-i="${i}" aria-label="Step ${i + 1}: ${f.t}"><span class="nd">${pad2(i + 1)}</span><span class="lb">${f.t}</span></button>`).join("");
  cap.innerHTML = `<div class="big">01</div><div class="txt"><h5></h5><p></p></div><div class="pctl"><button data-a="prev" aria-label="Previous step">◀</button><button data-a="play" aria-label="Pause">❚❚</button><button data-a="next" aria-label="Next step">▶</button></div>`;
  hostEl.append(r, cap);
  let ctl;
  r.onclick = e => { const b = e.target.closest("button"); if (b && ctl) ctl.go(+b.dataset.i); };
  cap.onclick = e => { const a = e.target.closest("button")?.dataset.a; if (!a || !ctl) return; a === "play" ? ctl.toggle() : a === "next" ? ctl.next() : ctl.prev(); };
  return {
    bind: c => ctl = c,
    ui: (i, playing) => {
      $$("button", r).forEach((b, j) => { b.classList.toggle("on", j === i); b.classList.toggle("done", j < i); });
      $(".fill", r).style.width = `calc(${i / (N - 1)} * (100% - 100% / 6))`;
      $(".big", cap).textContent = pad2(i + 1);
      const tx = $(".txt", cap); tx.style.animation = "none"; tx.offsetWidth; tx.style.animation = "";
      $("h5", cap).textContent = FLOW[i].t; $("p", cap).textContent = FLOW[i].d;
      const pb = $('[data-a="play"]', cap); pb.textContent = playing ? "❚❚" : "▶"; pb.setAttribute("aria-label", playing ? "Pause" : "Play");
    }
  };
}

/* =====================================================================
   A · 3D DATA HALL (three.js r128, loaded on demand)
   ===================================================================== */
{
  const v = variant();
  v.innerHTML = `<div class="px p3d" id="p3d"><div class="load">Loading 3D data hall…</div><div class="vig"></div>
    <div class="top"><span class="hud-chip glass" id="p3Chip"><i></i>LIVE · DATA HALL A · ROW 2</span>
      <div class="stat glass" id="p3Stat"><span>LINK <b id="p3L">DOWN</b></span><span>RX POWER <b id="p3R">-24.9 dBm</b></span><span>TICKET <b id="p3T">NEW</b></span></div></div>
    <div class="bottom glass" id="p3Bot"></div></div>
    <div class="wf-note" style="margin-top:10px;text-align:right">3D scene · example scenario · illustrative values · move your pointer to look around</div>`;
  const root = $("#p3d", v), bot = $("#p3Bot", v), R = rail(bot);
  let S = null, step = 0, stepT = 0;
  const STAT = [["DOWN", C.r, "-24.9 dBm", C.r, "NEW", C.y], ["DOWN", C.r, "-24.9 dBm", C.r, "IN PROGRESS", C.a], ["DOWN", C.r, "-24.9 dBm", C.r, "TESTING", C.y], ["DOWN", C.r, "FAULT 142.6 m", C.r, "IN PROGRESS", C.a], ["UP", C.g, "-3.1 dBm", C.g, "VALIDATING", C.a], ["UP", C.g, "-3.1 dBm", C.g, "CLOSED · RCA", C.g]];
  function setStat(i) {
    const s = STAT[i];[["#p3L", 0], ["#p3R", 2], ["#p3T", 4]].forEach(([id, k]) => { const e = $(id, v); e.textContent = s[k]; e.style.color = s[k + 1]; });
    $("#p3Chip", v).style.setProperty("--dot", i < 4 ? C.r : C.g);
  }
  const ctl = flow(root, v, { dur: 5600, onStep: i => { step = i; stepT = performance.now(); setStat(i); if (S) S.onStep(i); }, onUI: R.ui });
  R.bind(ctl);

  const loadThree = () => window.THREE ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement("script"); s.crossOrigin = "anonymous"; s.src ="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  function init() {
    if (S !== null) return; S = false;
    loadThree().then(build).catch(() => { $(".load", root).textContent = "3D view needs WebGL and an internet connection."; });
  }
  hooks.A = init;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && v.classList.contains("show")) init(); }, { rootMargin: "200px" }).observe(root);

  function build() {
    const T = window.THREE;
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch (e) { $(".load", root).textContent = "3D view needs WebGL."; return; }
    $(".load", root).remove();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x03060d, 1);
    root.prepend(renderer.domElement);
    const scene = new T.Scene(); scene.fog = new T.FogExp2(0x03060d, .07);
    const cam = new T.PerspectiveCamera(40, 1, .1, 120);
    scene.add(new T.AmbientLight(0x3b4a6b, .55));
    scene.add(new T.HemisphereLight(0x22d3ee, 0x0b1020, .35));
    const dl = new T.DirectionalLight(0xbfd7ff, .55); dl.position.set(4, 9, 6); scene.add(dl);

    /* textures */
    const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
    const glow = canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); });
    const ringT = canvasTex(256, 256, x => { x.strokeStyle = "#fff"; x.lineWidth = 6; x.shadowColor = "#fff"; x.shadowBlur = 12; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); });
    const seed = n => { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
    const rackFace = (k, leds) => canvasTex(128, 384, (x, w, h) => {
      const rnd = seed(k * 13 + 7);
      x.fillStyle = leds ? "#000" : "#0b1220"; x.fillRect(0, 0, w, h);
      let y = 8;
      while (y < h - 10) {
        const uh = [12, 12, 24, 24, 36][Math.floor(rnd() * 5)];
        if (!leds) { const g = x.createLinearGradient(0, y, 0, y + uh); g.addColorStop(0, "#1b2640"); g.addColorStop(1, "#111a2e"); x.fillStyle = g; x.fillRect(8, y, w - 16, uh - 2); x.fillStyle = "rgba(255,255,255,.05)"; for (let vx = 40; vx < w - 30; vx += 5) x.fillRect(vx, y + 3, 2, uh - 8); }
        const col = rnd() > .75 ? "#22d3ee" : rnd() > .5 ? "#a78bfa" : "#10b981";
        x.fillStyle = leds ? col : "#0f172a"; x.fillRect(w - 26, y + uh / 2 - 2, 4, 4); x.fillRect(w - 18, y + uh / 2 - 2, 4, 4);
        if (leds && rnd() > .6) { x.fillStyle = "#22d3ee"; x.fillRect(12, y + uh / 2 - 1, 14, 2); }
        y += uh;
      }
    });

    /* floor, grid, aisle */
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: 0x060a14, roughness: .32, metalness: .75 }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const grid = new T.GridHelper(60, 100, 0x0e7490, 0x0d1b30); grid.material.transparent = true; grid.material.opacity = .35; grid.position.y = .002; scene.add(grid);
    const aisle = new T.Mesh(new T.PlaneGeometry(9, 1.3), new T.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: .06 }));
    aisle.rotation.x = -Math.PI / 2; aisle.position.set(.4, .004, 0); scene.add(aisle);

    /* racks: two rows facing the aisle */
    const rackMat = new T.MeshStandardMaterial({ color: 0x0a101d, metalness: .85, roughness: .35 });
    const faceMats = [0, 1, 2].map(k => new T.MeshStandardMaterial({ map: rackFace(k, false), emissiveMap: rackFace(k, true), emissive: 0xffffff, emissiveIntensity: 1.3, metalness: .4, roughness: .55 }));
    const RX = [-2.7, -1.8, -.9, 0, .9, 1.8, 2.7, 3.6];
    const mkRack = (x, z, face, k) => {
      const g = new T.Group(); g.position.set(x, 0, z);
      const body = new T.Mesh(new T.BoxGeometry(.78, 2.2, 1.05), rackMat); body.position.y = 1.1; g.add(body);
      const f = new T.Mesh(new T.PlaneGeometry(.7, 2.08), faceMats[k % 3]); f.position.set(0, 1.1, face * .53); if (face < 0) f.rotation.y = Math.PI; g.add(f);
      scene.add(g); return g;
    };
    RX.forEach((x, k) => { mkRack(x, -1.25, 1, k); mkRack(x, 1.25, -1, k + 1); });
    const accent = (x, z, col) => { const m = new T.Mesh(new T.BoxGeometry(.78, .03, .04), new T.MeshBasicMaterial({ color: col })); m.position.set(x, 2.22, z); scene.add(m); const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(1.4, .5, 1); s.position.set(x, 2.25, z); scene.add(s); };
    accent(0, -.72, 0x22d3ee); accent(1.8, .72, 0xa78bfa);

    /* overhead tray + patch panel */
    const metal = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: .9, roughness: .3 });
    const tray = new T.Mesh(new T.BoxGeometry(8.6, .05, .42), metal); tray.position.set(.45, 2.62, 0); scene.add(tray);
    [-2.5, .45, 3.4].forEach(x => { const rod = new T.Mesh(new T.CylinderGeometry(.015, .015, 1.6), metal); rod.position.set(x, 3.42, 0); scene.add(rod); });
    const pp = new T.Mesh(new T.BoxGeometry(.5, .14, .3), new T.MeshStandardMaterial({ color: 0x172036, metalness: .6, roughness: .4, emissive: 0x34d399, emissiveIntensity: .15 })); pp.position.set(.9, 2.72, 0); scene.add(pp);

    /* fiber route */
    const P = [[0, 1.85, -.73], [0, 2.05, -.55], [.05, 2.62, -.2], [.9, 2.66, 0], [1.6, 2.64, .08], [1.8, 2.3, .45], [1.8, 1.55, .73]].map(p => new T.Vector3(...p));
    const curve = new T.CatmullRomCurve3(P, false, "catmullrom", .2);
    const FT = .74, faultPos = curve.getPoint(FT);
    const sub = (a, b) => new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, k) => curve.getPoint(lerp(a, b, k / 39))));
    const fibA = new T.Mesh(new T.TubeGeometry(sub(0, FT), 160, .02, 8), new T.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.6 }));
    const fibB = new T.Mesh(new T.TubeGeometry(sub(FT, 1), 80, .02, 8), new T.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: .5 }));
    scene.add(fibA, fibB);
    const portMk = (p, col) => { const m = new T.Mesh(new T.BoxGeometry(.1, .05, .02), new T.MeshBasicMaterial({ color: col })); m.position.copy(p); scene.add(m); return m; };
    portMk(P[0], 0x22d3ee); const sPort = portMk(P[P.length - 1], 0xf43f5e);

    /* pulses */
    const pulses = Array.from({ length: 34 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0x7dd3fc, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(.12); scene.add(s); return s; });
    /* fault */
    const fGlow = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xf43f5e, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); fGlow.position.copy(faultPos); scene.add(fGlow);
    const fRing = new T.Sprite(new T.SpriteMaterial({ map: ringT, color: 0xf43f5e, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); fRing.position.copy(faultPos); scene.add(fRing);
    const fLight = new T.PointLight(0xf43f5e, 2, 3.5); fLight.position.copy(faultPos); scene.add(fLight);
    const scanRings = [P[0], new T.Vector3(.9, 2.72, 0), P[P.length - 1]].map(p => { const s = new T.Sprite(new T.SpriteMaterial({ map: ringT, color: 0x22d3ee, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.position.copy(p); scene.add(s); return s; });

    /* holographic panels */
    const holo = (w, h, pw, ph) => { const c = document.createElement("canvas"); c.width = pw; c.height = ph; const t = new T.CanvasTexture(c); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, opacity: 0 })); scene.add(m); return { m, t, x: c.getContext("2d"), W: pw, H: ph }; };
    const otdr = holo(1.7, .95, 640, 360); otdr.m.position.set(.85, 3.35, .05);
    const done = holo(2.2, .8, 720, 260); done.m.position.set(.8, 3.6, 0);
    function drawOTDR(prog, mark) {
      const { x, W, H } = otdr; x.clearRect(0, 0, W, H);
      x.fillStyle = "rgba(34,211,238,.06)"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(34,211,238,.55)"; x.lineWidth = 3; x.strokeRect(2, 2, W - 4, H - 4);
      x.strokeStyle = "rgba(34,211,238,.15)"; x.lineWidth = 1; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * W / 8, 40); x.lineTo(i * W / 8, H - 20); x.stroke(); } for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(20, 40 + i * (H - 60) / 5); x.lineTo(W - 20, 40 + i * (H - 60) / 5); x.stroke(); }
      x.fillStyle = "#67e8f9"; x.font = "600 20px JetBrains Mono, monospace"; x.fillText("OTDR · 1310 nm · SMF", 24, 30);
      x.shadowColor = "#22d3ee"; x.shadowBlur = 14; x.strokeStyle = "#67e8f9"; x.lineWidth = 3; x.beginPath();
      for (let k = 0; k <= 300 * prog; k++) { const d = k / 300 * 250; let L = -1.5 - d * .012 - (d > 12.4 ? .4 : 0) - (d > 142.6 ? 4.8 : 0); L += Math.exp(-((d - 142.6) ** 2) / 4) * 3 + Math.exp(-((d - 12.4) ** 2) / 2) * 1.2; if (d > 200) L = -11 + Math.sin(k * 1.7) * .5; const px = 20 + d / 250 * (W - 40), py = 50 + (-L) / 13 * (H - 80); k ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke(); x.shadowBlur = 0;
      if (mark) { const mx = 20 + 142.6 / 250 * (W - 40); x.strokeStyle = "#fb7185"; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(mx, 40); x.lineTo(mx, H - 20); x.stroke(); x.setLineDash([]); x.fillStyle = "#fda4af"; x.font = "700 22px JetBrains Mono, monospace"; x.fillText("EVENT 142.6 m · 4.8 dB", mx + 12, 78); }
      otdr.t.needsUpdate = true;
    }
    (() => { const { x, W, H } = done; x.clearRect(0, 0, W, H); x.strokeStyle = "rgba(16,185,129,.8)"; x.lineWidth = 4; x.strokeRect(3, 3, W - 6, H - 6); x.fillStyle = "rgba(16,185,129,.08)"; x.fillRect(3, 3, W - 6, H - 6); x.shadowColor = "#10b981"; x.shadowBlur = 20; x.fillStyle = "#6ee7b7"; x.font = "800 64px Inter, sans-serif"; x.fillText("✓ RESOLVED", 40, 110); x.shadowBlur = 0; x.fillStyle = "#a7f3d0"; x.font = "600 26px JetBrains Mono, monospace"; x.fillText("RCA logged · DCIM + Visio updated", 42, 180); done.t.needsUpdate = true; })();
    const burst = new T.Sprite(new T.SpriteMaterial({ map: ringT, color: 0x10b981, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); burst.position.copy(faultPos); scene.add(burst);

    /* camera keyframes [pos, target] */
    const fp = faultPos;
    const KF = [[[6.2, 5.4, 6.4], [.7, 1.3, 0]], [[-2.4, 2.3, .1], [1.1, 1.75, 0]], [[-1.2, 3.3, .05], [.85, 3.3, .05]], [[-.9, 3.7, 0], [fp.x, fp.y, fp.z]], [[-1.4, 3.1, 0], [1.75, 1.9, .5]], [[5.2, 4.6, 5.4], [.8, 2.1, 0]]];
    const camPos = new T.Vector3(...KF[0][0]), camTgt = new T.Vector3(...KF[0][1]), wantPos = camPos.clone(), wantTgt = camTgt.clone();
    cam.position.copy(camPos);
    let mx = 0, my = 0;
    root.addEventListener("pointermove", e => { const r = root.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; });
    root.addEventListener("pointerleave", () => { mx = my = 0; });

    const fit = () => { const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 640 ? 55 : 40; cam.updateProjectionMatrix(); };
    new ResizeObserver(fit).observe(root); fit();
    let visible = true; new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(root);

    S = {
      onStep(i) {
        wantPos.set(...KF[i][0]); wantTgt.set(...KF[i][1]);
        const fixed = i >= 4;
        fibB.material.color.set(fixed ? 0x10b981 : 0xf43f5e); fibB.material.emissive.set(fixed ? 0x10b981 : 0xf43f5e); fibB.material.emissiveIntensity = fixed ? 1.6 : .5;
        fibA.material.color.set(fixed ? 0x34d399 : 0x22d3ee); fibA.material.emissive.set(fixed ? 0x34d399 : 0x22d3ee);
        sPort.material.color.set(fixed ? 0x10b981 : 0xf43f5e);
        if (i === 4) burst.material.opacity = 1, burst.userData.t0 = performance.now();
      }
    };
    S.onStep(step);
    const t0 = performance.now();
    (function loop(now) {
      requestAnimationFrame(loop);
      if (!visible || !v.classList.contains("show")) return;
      const t = Math.max(0, now - t0) / 1000, st = Math.max(0, now - stepT) / 1000, fixed = step >= 4;
      camPos.lerp(wantPos, reduced ? 1 : .045); camTgt.lerp(wantTgt, reduced ? 1 : .05);
      const far = root.clientWidth < 640 ? 1.8 : 1;
      cam.position.set(camTgt.x + (camPos.x - camTgt.x) * far + mx * .5, camTgt.y + (camPos.y - camTgt.y) * far - my * .3, camTgt.z + (camPos.z - camTgt.z) * far); cam.lookAt(camTgt);
      faceMats.forEach((m, k) => m.emissiveIntensity = 1.1 + Math.sin(t * 2.2 + k * 2) * .35);
      pulses.forEach((s, k) => {
        const p = ((t * .22) + k / pulses.length) % 1, end = fixed ? 1 : FT, u = clamp(p * end);
        s.position.copy(curve.getPoint(u));
        const nearEnd = !fixed && p > .9; s.material.color.set(fixed ? 0x6ee7b7 : nearEnd ? 0xfb7185 : 0x7dd3fc);
        s.material.opacity = nearEnd ? (1 - p) * 10 : 1; s.scale.setScalar(.1 + Math.sin(t * 6 + k) * .015);
      });
      const pul = .5 + .5 * Math.sin(t * 6);
      fGlow.visible = fRing.visible = !fixed; fLight.intensity = fixed ? 0 : 1.2 + pul * 2.4;
      fGlow.scale.setScalar(.35 + pul * .25); const rp = (t * .8) % 1; fRing.scale.setScalar(.2 + rp * .9); fRing.material.opacity = (1 - rp) * (step === 3 ? 1 : .55);
      scanRings.forEach((s, k) => { const q = (t * .9 + k * .3) % 1; s.visible = step === 1; s.scale.setScalar(.1 + q * .7); s.material.opacity = 1 - q; });
      const showO = step === 2 || step === 3; otdr.m.material.opacity = lerp(otdr.m.material.opacity, showO ? .95 : 0, .08); otdr.m.lookAt(cam.position);
      if (showO) drawOTDR(step === 2 ? clamp(st / 3) : 1, step === 3);
      done.m.material.opacity = lerp(done.m.material.opacity, step === 5 ? .95 : 0, .06); done.m.lookAt(cam.position);
      if (burst.userData.t0) { const q = clamp((now - burst.userData.t0) / 1400); burst.scale.setScalar(.2 + ease(q) * 2.2); burst.material.opacity = 1 - q; if (q >= 1) burst.userData.t0 = 0; }
      renderer.render(scene, cam);
    })(t0);
  }
}

})();
