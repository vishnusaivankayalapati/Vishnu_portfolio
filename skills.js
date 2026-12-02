/* Skills section: 8 domains orbit the total skill count, linked to the employers where each was used.
   All data comes from data.js (the resume). */
(() => {
const $ = s => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DOMS = Object.keys(SKILLS), CNT = DOMS.map(d => SKILLS[d].length), TOTAL = CNT.reduce((a, b) => a + b, 0);
const SHORT = ["DC Ops", "Servers", "Network", "Cabling", "Testing", "Power", "Incident", "Docs"];
const R = [...ROLES].reverse();
const DC = ["#22d3ee", "#a78bfa", "#38bdf8", "#34d399", "#fbbf24", "#fb923c", "#f472b6", "#c084fc"];
const RC = { wip: "#fbbf24", att: "#a78bfa", cap: "#22d3ee" };
const pad2 = n => String(n).padStart(2, "0");


const wrap = $(".orbit"), svg = $("#orb"), NS = "http://www.w3.org/2000/svg", cx = 320, cy = 236;
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
mk("defs", {}).innerHTML = `<radialGradient id="skCore"><stop offset="0" stop-color="#22d3ee"/><stop offset=".6" stop-color="#6366f1"/><stop offset="1" stop-color="#a78bfa" stop-opacity=".2"/></radialGradient>
  <filter id="skGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
[110, 190, 236].forEach(r => mk("ellipse", { class: "oring", cx, cy, rx: r * 1.18, ry: r * .86 }));

const SAT = R.map((r, i) => ({ r, x: cx + [-240, 0, 240][i], y: [450, 494, 450][i] }));
const linkG = mk("g", {}), nodeG = mk("g", {}), core = mk("g", { "aria-hidden": "true" });
mk("circle", { cx, cy, r: 62, fill: "url(#skCore)", filter: "url(#skGlow)", opacity: .9 }, core);
mk("circle", { cx, cy, r: 74, fill: "none", stroke: "rgba(34,211,238,.35)", "stroke-dasharray": "3 5" }, core)
  .innerHTML = reduced ? "" : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="30s" repeatCount="indefinite"/>`;
mk("text", { x: cx, y: cy - 2, "text-anchor": "middle", fill: "#fff", "font-size": 32, "font-weight": 800, "font-family": "Inter" }, core).textContent = TOTAL;
mk("text", { x: cx, y: cy + 20, "text-anchor": "middle", fill: "#e0f2fe", "font-size": 12, "font-family": "JetBrains Mono" }, core).textContent = "SKILLS";
SAT.forEach(s => {
  s.g = mk("g", { class: "sat", "aria-hidden": "true" });
  mk("rect", { x: s.x - 62, y: s.y - 18, width: 124, height: 36, rx: 18, fill: "#0a1020", stroke: RC[s.r.id], "stroke-width": 1.5 }, s.g);
  mk("text", { x: s.x, y: s.y + 5, "text-anchor": "middle" }, s.g).textContent = s.r.org;
});

let ang = 0, spin = true, sel = 0, visible = false;
const nodes = DOMS.map((d, i) => {
  const used = R.filter(r => r.domains.includes(d)).map(r => r.org).join(", ");
  const g = mk("g", { class: "node", tabindex: 0, role: "button", "aria-label": `${d}: ${CNT[i]} skills, used at ${used}` }, nodeG);
  const rad = 16 + CNT[i] * 1.6;
  mk("circle", { class: "halo", r: rad + 9, fill: DC[i], opacity: .15 }, g);
  mk("circle", { class: "core", r: rad, fill: DC[i], filter: "url(#skGlow)" }, g);
  mk("text", { class: "c", "text-anchor": "middle", y: 4 }, g).textContent = CNT[i];
  const label = mk("text", { "text-anchor": "middle", y: rad + 18 }, g); label.textContent = d;
  const links = SAT.filter(s => s.r.domains.includes(d)).map(s => ({ s, p: mk("path", { class: "link", stroke: RC[s.r.id] }, linkG) }));
  const cl = mk("path", { class: "link", stroke: DC[i] }, linkG);
  const act = () => { spin = false; show(i, true); };
  g.addEventListener("mouseenter", act); g.addEventListener("focus", act);
  g.addEventListener("click", act);
  g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  g.addEventListener("mouseleave", () => { spin = true; clear(); });
  g.addEventListener("blur", () => { spin = true; clear(); });
  return { g, links, cl, i, label, rad };
});

function place() {
  nodes.forEach(n => {
    const a = ang + n.i / nodes.length * Math.PI * 2 - Math.PI / 2;
    const x = cx + 236 * Math.cos(a), y = cy + 168 * Math.sin(a);
    n.g.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)})`);
    n.cl.setAttribute("d", `M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`);
    n.links.forEach(l => l.p.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + l.s.x) / 2).toFixed(1)} ${((y + l.s.y) / 2 + 40).toFixed(1)} ${l.s.x} ${l.s.y - 18}`));
  });
}
(function loop() {
  if (visible && spin && !reduced) { ang += .0022; place(); }
  requestAnimationFrame(loop);
})();
place();
new IntersectionObserver(([e]) => visible = e.isIntersecting, { threshold: .1 }).observe(wrap);

/* larger, shorter labels when the orbit is drawn small (phones) */
const fit = () => {
  const small = wrap.clientWidth < 520;
  wrap.classList.toggle("sm", small);
  nodes.forEach(n => { n.label.textContent = small ? SHORT[n.i] : DOMS[n.i]; n.label.setAttribute("y", n.rad + (small ? 26 : 18)); });
};
new ResizeObserver(fit).observe(wrap); fit();

function highlight(i) {
  nodes.forEach(n => {
    const on = n.i === i;
    n.g.classList.toggle("sel", on);
    n.cl.classList.toggle("hot", on);
    n.links.forEach(l => l.p.classList.toggle("hot", on));
    n.g.style.opacity = on ? 1 : .35;
  });
  SAT.forEach(s => s.g.classList.toggle("hot", R.find(r => r === s.r).domains.includes(DOMS[i])));
}
function clear() {
  nodes.forEach(n => { n.g.style.opacity = 1; n.g.classList.remove("sel"); n.cl.classList.remove("hot"); n.links.forEach(l => l.p.classList.remove("hot")); });
  SAT.forEach(s => s.g.classList.remove("hot"));
}
const panel = $("#dPanel");
function show(i, hl) {
  sel = i; const d = DOMS[i];
  if (hl) highlight(i);
  panel.innerHTML = `<div class="dk" style="color:${DC[i]}">DOMAIN ${pad2(i + 1)} / ${pad2(DOMS.length)}</div>
    <div class="dn">${CNT[i]}</div><h5>${d}</h5>
    <div class="dl">Listed skills</div>
    <div class="d-chips">${SKILLS[d].map((s, j) => `<span style="animation-delay:${j * 30}ms">${s}</span>`).join("")}</div>
    <div class="dl" style="margin-top:16px">Mentioned in</div>
    <div class="d-roles">${R.map(r => `<span class="${r.domains.includes(d) ? "" : "off"}" style="background:${RC[r.id]}">${r.org}</span>`).join("")}</div>
    <div class="d-nav"><button data-s="-1" aria-label="Previous domain">← Prev</button><button data-s="1" aria-label="Next domain">Next →</button></div>`;
}
panel.addEventListener("click", e => {
  const b = e.target.closest("button[data-s]"); if (!b) return;
  show((sel + +b.dataset.s + DOMS.length) % DOMS.length, true);
  spin = false; clearTimeout(panel._t); panel._t = setTimeout(() => { spin = true; clear(); }, 4000);
});
show(0, false);
})();
