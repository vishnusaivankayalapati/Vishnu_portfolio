/* Rack section: blueprint-style rack elevation (the kind of Visio rack diagram named in the resume).
   Equipment and descriptions come from RACK, ROLES and SKILLS in data.js. The layout is illustrative. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const R = [...ROLES].reverse();
const CAT = { net: ["Network", "#22d3ee"], cab: ["Cabling", "#34d399"], srv: ["Compute", "#a78bfa"], pwr: ["Power", "#fbbf24"] };
const TOTAL_U = RACK.reduce((a, u) => a + u.u, 0);
let topU = TOTAL_U;
const UPOS = RACK.map(u => { const p = { ...u, top: topU, bottom: topU - u.u + 1 }; topU -= u.u; return p; });
const uRange = p => p.u > 1 ? `U${p.bottom}–U${p.top}` : `U${p.top}`;
const pad2 = n => String(n).padStart(2, "0");

const host = $("#rkVariants");
host.innerHTML = `<div class="rk-stage"><div><div class="bp-wrap"><svg class="bp" id="bpSvg" viewBox="0 0 760 540" role="group" aria-label="Rack elevation drawing. Select a unit for details."></svg></div>
  <div class="rk-hint">Hover, tap or use ↑ ↓ to inspect a unit</div></div>
  <div class="rk-panel" id="bpPanel" aria-live="polite"></div></div>`;
const s = $("#bpSvg"), pnl = $("#bpPanel");
const X0 = 150, X1 = 420, Y0 = 50, UH = 30, H = TOTAL_U * UH, Y1 = Y0 + H;

sv("defs", {}, s).innerHTML = `<pattern id="bpGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(125,211,252,.08)"/></pattern>
  <pattern id="bpGrid2" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="rgba(125,211,252,.16)"/></pattern>
  ${Object.entries(CAT).map(([k, [, c]], i) => `<pattern id="h-${k}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(${[45, -45, 0, 90][i]})"><rect width="8" height="8" fill="${c}" opacity=".08"/><path d="M0 0V8" stroke="${c}" stroke-width="1" opacity=".45"/></pattern>`).join("")}
  <marker id="bpArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7dd3fc"/></marker>`;
sv("rect", { width: 760, height: 540, fill: "url(#bpGrid)" }, s);
sv("rect", { width: 760, height: 540, fill: "url(#bpGrid2)" }, s);

/* cabinet outline, rails, U ruler and overall dimension */
sv("rect", { class: "ln draw", x: X0 - 14, y: Y0 - 14, width: X1 - X0 + 28, height: H + 28, pathLength: 1 }, s);
sv("rect", { class: "ln draw", x: X0, y: Y0, width: X1 - X0, height: H, pathLength: 1 }, s);
for (let i = 0; i <= TOTAL_U; i++) {
  const yy = Y0 + i * UH;
  sv("line", { class: "ln fade", x1: X0 - 44, x2: X0 - 14, y1: yy, y2: yy, "stroke-opacity": .5 }, s);
  if (i < TOTAL_U) sv("text", { class: "fade", x: X0 - 22, y: yy + UH / 2 + 4, "text-anchor": "end", "font-size": 10 }, s).textContent = TOTAL_U - i;
}
sv("text", { class: "fade", x: X0 - 44, y: Y0 - 22, "font-size": 10 }, s).textContent = "RU";
sv("line", { class: "ln fade", x1: X0 - 70, x2: X0 - 70, y1: Y0, y2: Y1, "marker-start": "url(#bpArr)", "marker-end": "url(#bpArr)" }, s);
sv("text", { class: "fade", x: X0 - 80, y: Y0 + H / 2, "font-size": 11, transform: `rotate(-90 ${X0 - 80} ${Y0 + H / 2})`, "text-anchor": "middle" }, s).textContent = `${TOTAL_U}U SHOWN`;

/* units with leader-line callouts */
const units = UPOS.map((u, i) => {
  const yy = Y0 + (TOTAL_U - u.top) * UH, hh = u.u * UH, ly = yy + hh / 2, lx = X1 + 40;
  const g = sv("g", { class: "unit", tabindex: 0, role: "button", "aria-label": `${u.label}, ${uRange(u)}` }, s);
  sv("rect", { class: "body draw", x: X0 + 4, y: yy + 3, width: X1 - X0 - 8, height: hh - 6, fill: `url(#h-${u.cls})`, pathLength: 1, style: `transition-delay:${.4 + i * .08}s` }, g);
  sv("rect", { class: "scan", x: X0 + 4, y: yy + 3, width: 3, height: hh - 6, fill: CAT[u.cls][1] }, g);
  sv("text", { class: "fade name", x: X0 + 14, y: ly + 4, "font-size": 11, fill: "#e0f2fe" }, g).textContent = u.label.split("·")[0].trim();
  sv("line", { class: "leader fade", x1: X1 - 4, x2: lx + 20, y1: ly, y2: ly }, g);
  sv("circle", { class: "dot fade", cx: X1 - 4, cy: ly, r: 2.5 }, g);
  sv("text", { class: "lbl fade", x: lx + 26, y: ly + 4, "font-size": 11 }, g).textContent = `${pad2(i + 1)}  ${uRange(u)}  ${CAT[u.cls][0].toUpperCase()}`;
  const go = () => pick(i);
  g.addEventListener("click", go); g.addEventListener("mouseenter", go); g.addEventListener("focus", go);
  g.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = (i + (e.key === "ArrowDown" ? 1 : -1) + UPOS.length) % UPOS.length; units[n].focus(); }
  });
  return g;
});

/* title block and legend */
const tb = sv("g", { class: "fade" }, s);
sv("rect", { class: "ln", x: 470, y: 452, width: 270, height: 70 }, tb);
[["DRAWING", "RACK ELEVATION · FRONT"], ["SOURCE", "EQUIPMENT NAMED IN RESUME"], ["NOTE", "ILLUSTRATIVE · NOT A REAL SITE"]].forEach(([k, val], i) => {
  sv("text", { x: 480, y: 472 + i * 20, "font-size": 9, "fill-opacity": .6 }, tb).textContent = k;
  sv("text", { x: 548, y: 472 + i * 20, "font-size": 10 }, tb).textContent = val;
});
const lg = sv("g", { class: "fade" }, s);
Object.entries(CAT).forEach(([k, [n]], i) => {
  const x = X0 - 14 + i * 76;
  sv("rect", { x, y: Y1 + 30, width: 14, height: 14, fill: `url(#h-${k})`, stroke: "#7dd3fc", "stroke-width": .8 }, lg);
  sv("text", { x: x + 20, y: Y1 + 41, "font-size": 10 }, lg).textContent = n;
});

function pick(i) {
  units.forEach((g, j) => g.classList.toggle("on", j === i));
  const u = UPOS[i], [cn, cc] = CAT[u.cls];
  pnl.style.setProperty("--uc", cc);
  pnl.innerHTML = `<div class="cat">${cn.toUpperCase()} · ${uRange(u)} · ${u.u}U</div><h5>${u.label}</h5><p>${u.info}</p>
    <div class="sub">Named in these roles on the resume</div>
    <div class="rk-pills">${R.map(r => `<span class="${u.roles.includes(r.id) ? "" : "off"}" style="background:${r.color}">${r.org}</span>`).join("")}</div>`;
}
pick(4);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); s.classList.add("in"); } }, { threshold: .25 }).observe(s);
})();
