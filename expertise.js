/* Core expertise: patch panel. Each port is a skill area; plugging one in runs a cable to the
   monitor, which shows the details. Content comes from COMPETENCIES, SKILLS and ROLES in data.js. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const R = [...ROLES].reverse();
const pad2 = n => String(n).padStart(2, "0");
const DOM = { srv: "Server Hardware", fib: "Cabling & Fiber", net: "Networking", pwr: "Power & Cooling", inc: "Incident & Maintenance", doc: "Documentation" };
const COL = { srv: "#a78bfa", fib: "#34d399", net: "#22d3ee", pwr: "#fbbf24", inc: "#f472b6", doc: "#38bdf8" };
const ICON = {
  srv: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  fib: '<path d="M3 12c4 0 4-7 9-7s5 14 9 14"/><circle cx="3" cy="12" r="1.5"/><circle cx="21" cy="19" r="1.5"/><path d="M3 18c3 0 4-3 7-3"/>',
  net: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>',
  pwr: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  inc: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>'
};
const C = COMPETENCIES.map(c => {
  const dom = DOM[c.k];
  return { ...c, dom, color: COL[c.k], n: SKILLS[dom].length, roles: R.filter(r => r.domains.includes(dom)) };
});

const pp = $("#exPP"), ports = $("#exPorts"), cable = $("#exCable"), scr = $("#exScreen");
let sel = -1, auto = !reduced, visible = false, timer, typeT;

C.forEach((c, i) => {
  const p = el("button", "port", `<span class="pn">${pad2(i + 1)}</span><span class="jack"></span><span class="pl">${c.t}</span>`);
  p.style.setProperty("--xc", c.color);
  p.setAttribute("role", "tab"); p.setAttribute("aria-selected", "false"); p.setAttribute("aria-label", `Port ${i + 1}: ${c.t}`);
  p.onclick = () => { auto = false; plug(i); };
  p.onkeydown = e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault(); auto = false;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + C.length) % C.length;
    plug(n); $$(".port", ports)[n].focus();
  };
  ports.appendChild(p);
});

function drawCable(animate) {
  if (sel < 0 || !pp.offsetParent) return;
  const box = pp.getBoundingClientRect(), j = $$(".jack", ports)[sel].getBoundingClientRect(), s = scr.getBoundingClientRect();
  const x1 = j.left + j.width / 2 - box.left, y1 = j.bottom - box.top, x2 = s.left + s.width / 2 - box.left, y2 = s.top - box.top;
  const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${x1.toFixed(1)} ${(y1 + 70).toFixed(1)} ${x2.toFixed(1)} ${(y2 - 70).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const col = C[sel].color;
  cable.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  cable.innerHTML = `<path d="${d}" stroke="#0b1222" stroke-width="9"/><path class="cb" d="${d}" stroke="${col}" stroke-width="5"/>
    <circle cx="${x2}" cy="${y2}" r="6" fill="${col}" opacity=".9"/>
    ${reduced ? "" : `<circle r="4" fill="#fff" style="filter:drop-shadow(0 0 5px ${col})"><animateMotion dur="1.6s" repeatCount="indefinite" path="${d}"/></circle>`}`;
  if (animate && !reduced) {
    const cb = $(".cb", cable), L = cb.getTotalLength();
    cb.style.strokeDasharray = L; cb.style.strokeDashoffset = L; cb.getBoundingClientRect();
    cb.style.transition = "stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)"; cb.style.strokeDashoffset = 0;
  }
}

function plug(i) {
  sel = i; const c = C[i];
  $$(".port", ports).forEach((p, j) => { p.classList.toggle("on", j === i); p.setAttribute("aria-selected", j === i); });
  pp.style.setProperty("--xc", c.color); scr.style.setProperty("--xc", c.color);
  scr.innerHTML = `<div class="pp-sb"><span>PORT ${pad2(i + 1)}</span><span>›</span><span>${c.dom.toUpperCase()}</span><span class="lk">● LINK UP</span></div>
    <div class="pp-body"><div class="pp-big">${`<svg viewBox="0 0 24 24">${ICON[c.k]}</svg>`}</div><div>
      <h5><span class="tt"></span><span class="cur"></span></h5><p>${c.d}</p>
      <div class="ex-tags">${c.tags.map(t => `<em>${t}</em>`).join("")}</div>
      <div class="pp-stats"><span><b>${c.n}</b>listed skills</span><span><b>${c.roles.length}/${R.length}</b>roles</span></div>
      <div class="ex-roles">${R.map(r => `<span class="${c.roles.includes(r) ? "" : "off"}" style="background:${r.color}">${r.org}</span>`).join("")}</div>
    </div></div>
    <div class="pp-foot">${auto ? "Auto-cycling ports · click any port to take over" : "Click a port or use ← → to switch"}</div>`;
  const tt = $(".tt", scr); clearInterval(typeT);
  if (reduced) tt.textContent = c.t;
  else { let k = 0; typeT = setInterval(() => { tt.textContent = c.t.slice(0, ++k); if (k >= c.t.length) clearInterval(typeT); }, 28); }
  drawCable(true);
}

plug(0);
timer = setInterval(() => { if (auto && visible && !document.hidden) plug((sel + 1) % C.length); }, 4000);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) drawCable(false); }, { threshold: .3 }).observe(pp);
new ResizeObserver(() => drawCable(false)).observe(pp);
pp.addEventListener("transitionend", e => { if (e.target === pp) drawCable(false); });
})();
