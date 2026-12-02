/* Overview section: holographic flip cards. All figures are derived from data.js (the resume). */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const toIdx = s => { const [y, m] = s.split("-").map(Number); return y * 12 + m - 1; };
const now = (() => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); })();
const mo = r => (r.end ? toIdx(r.end) : now) - toIdx(r.start) + 1;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DOMS = Object.keys(SKILLS), CNT = DOMS.map(d => SKILLS[d].length), TOTAL = CNT.reduce((a, b) => a + b, 0);
const R = [...ROLES].reverse();
const maxC = Math.max(...CNT), maxM = Math.max(...R.map(mo));
const eduMo = toIdx(EDU.end) - toIdx(EDU.start) + 1;
const rolesNaming = id => RACK.find(u => u.id === id).roles.length;
const tween = (to, ms, cb) => { if (reduced) return cb(to); const s = performance.now(); (function f(n) { const p = Math.min((n - s) / ms, 1); cb(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(s); };

const IC = {
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  lay: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  bld: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M9 17h6"/>',
  srv: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>',
  cap: '<path d="M22 9 12 4 2 9l10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'
};
const plural = n => n + (n === 1 ? " role" : " roles");
const CARDS = [
  { n: 5, s: "+", l: "Years in data center operations", ic: "cal", a: "#22d3ee", b: "#a78bfa", h: "Months by role", rows: R.map(r => [r.org, mo(r) / maxM, mo(r) + " mo"]) },
  { n: DOMS.length, l: "Technical skill domains", ic: "grid", a: "#fbbf24", b: "#fb923c", h: "Roles using each", rows: DOMS.slice(0, 5).map(d => { const n = R.filter(r => r.domains.includes(d)).length; return [d, n / R.length, n + "/" + R.length]; }) },
  { n: ROLES.length, l: "Organizations", ic: "bld", a: "#34d399", b: "#22d3ee", h: "Domain coverage", rows: R.map(r => [r.org, r.domains.length / DOMS.length, r.domains.length + "/" + DOMS.length]) },
  { n: 3, l: "Server platforms supported", ic: "srv", a: "#38bdf8", b: "#a78bfa", h: "Roles naming each", rows: [["Dell PowerEdge", "dell"], ["HPE ProLiant", "hpe"], ["Lenovo ThinkSys.", "len"]].map(([n, id]) => [n, rolesNaming(id) / R.length, plural(rolesNaming(id))]) },
  { n: EDU.gpa, d: 1, l: "M.S. GPA · Concordia", ic: "cap", a: "#fbbf24", b: "#f472b6", h: "Academic record", rows: [["GPA", EDU.gpa / 4, EDU.gpa + "/4"], ["Program", 1, eduMo + " mo"]] }
];

const grid = $("#aGrid");
CARDS.forEach((k, i) => {
  const f = el("div", "flip"); f.tabIndex = 0; f.setAttribute("role", "button"); f.setAttribute("aria-pressed", "false");
  f.setAttribute("aria-label", `${k.n}${k.s || ""} ${k.l}. Press to show details`);
  f.style.setProperty("--a", k.a); f.style.setProperty("--b", k.b); f.style.transitionDelay = i * 80 + "ms";
  f.innerHTML = `<div class="fin">
    <div class="face front"><div class="fic"><svg viewBox="0 0 24 24">${IC[k.ic]}</svg></div>
      <div class="num" data-n="${k.n}" data-d="${k.d || 0}" data-s="${k.s || ""}">0${k.s || ""}</div><div class="lbl">${k.l}</div>
      <div class="fhint">click to flip</div></div>
    <div class="face back"><h5>${k.h}</h5>${k.rows.map(r => `<div class="brow"><span>${r[0]}</span><i><u style="--w:${r[1] * 100}%"></u></i><b>${r[2]}</b></div>`).join("")}
      <div class="fhint">click to flip back</div></div></div>`;
  const inner = $(".fin", f);
  const tog = () => { inner.style.transform = ""; const on = f.classList.toggle("f"); f.setAttribute("aria-pressed", on); };
  f.onclick = tog;
  f.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } };
  f.onmousemove = e => {
    if (f.classList.contains("f") || reduced) return;
    const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    inner.style.transform = `rotateX(${-y * 14}deg) rotateY(${x * 16}deg)`;
    f.style.setProperty("--mx", (x + .5) * 100 + "%"); f.style.setProperty("--my", (y + .5) * 100 + "%");
  };
  f.onmouseleave = () => inner.style.transform = "";
  grid.appendChild(f);
});

new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  $$(".num", grid).forEach((n, i) => setTimeout(() => tween(+n.dataset.n, 1400, v => n.textContent = v.toFixed(+n.dataset.d) + n.dataset.s), i * 120));
}, { threshold: .25 }).observe(grid);
})();
