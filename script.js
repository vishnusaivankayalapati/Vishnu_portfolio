(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const toIdx = s => { const [y, m] = s.split("-").map(Number); return y * 12 + (m - 1); };
const nowIdx = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
const fmt = s => { const [y, m] = s.split("-"); return MON[m - 1] + " " + y; };
const months = r => (r.end ? toIdx(r.end) : nowIdx()) - toIdx(r.start) + 1;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DOMS = Object.keys(SKILLS);
const TOTAL = Object.values(SKILLS).reduce((a, b) => a + b.length, 0);
const byOrder = [...ROLES].reverse(); // oldest first

const tip = $("#tip");
const showTip = (x, y, t) => { tip.textContent = t; tip.style.opacity = 1; tip.style.left = Math.min(x + 14, innerWidth - 270) + "px"; tip.style.top = (y + 14) + "px"; };
const hideTip = () => tip.style.opacity = 0;
const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("show"); setTimeout(() => e.classList.remove("show"), 1800); };

$("#yr").textContent = new Date().getFullYear();

/* nav */
const menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
menuBtn.onclick = () => { const o = navLinks.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); };
navLinks.addEventListener("click", e => { if (e.target.tagName === "A") { navLinks.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); } });
addEventListener("scroll", () => {
  const h = document.documentElement;
  $("#progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + "%";
}, { passive: true });

/* hero: rotator */
const ROT = ["Server Hardware Break/Fix", "Fiber & Structured Cabling", "Layer 1 Network Troubleshooting", "Power & Cooling Infrastructure", "Incident Management & RCA", "Remote Hands Support"];
let ri = 0;
const rot = $("#rot");
if (!reduced) setInterval(() => {
  ri = (ri + 1) % ROT.length;
  const target = ROT[ri]; let i = 0;
  const t = setInterval(() => { rot.textContent = target.slice(0, ++i); if (i >= target.length) clearInterval(t); }, 28);
}, 2800);

/* hero: rack */
const HU = [["Cisco Nexus", "#22d3ee"], ["Cisco Catalyst", "#22d3ee"], ["Fiber panel · SMF/MMF", "#34d399"], ["Copper panel · Cat6a", "#34d399"], ["Dell PowerEdge", "#8b5cf6"], ["HPE ProLiant", "#8b5cf6"], ["Lenovo ThinkSystem", "#8b5cf6"], ["PDU · RPP", "#f59e0b"]];
const hu = $("#heroUnits");
HU.forEach(([n, c], i) => {
  const y = 24 + i * 37;
  hu.insertAdjacentHTML("beforeend",
    `<rect class="hu" x="102" y="${y}" width="196" height="30" rx="5"/>
     <rect x="102" y="${y}" width="4" height="30" rx="2" fill="${c}"/>
     <text class="hu-t" x="116" y="${y + 19}">${n}</text>
     <circle class="led" cx="284" cy="${y + 15}" r="3.5" fill="${c}" style="animation-delay:${i * .25}s"/>
     <circle class="led" cx="272" cy="${y + 15}" r="3.5" fill="#34d399" style="animation-delay:${i * .4}s"/>`);
});
/* hero: task log, cycling through resume skills */
const LOG = ["Rack & Stack", "RAID Configuration", "BIOS/UEFI verification", "Firmware Updates", "OTDR fiber test", "Optical power reading", "VLAN verification", "SFP/SFP+ replacement", "Power monitoring", "Root Cause Analysis", "Asset inventory update", "Rack elevation diagram"];
const log = $("#log"); let li = 0;
const pushLog = () => {
  const d = el("div", "", `<span class="mono">›</span> ${LOG[li++ % LOG.length]} <b>✓</b>`);
  log.appendChild(d); while (log.children.length > 3) log.firstChild.remove();
};
for (let i = 0; i < 3; i++) pushLog();
if (!reduced) setInterval(pushLog, 1600);

/* hero stats */
const HS = [["5+", "Years"], [ROLES.length, "Organizations"], [EDU.gpa.toFixed(1), "M.S. GPA"]];
$("#heroStats").innerHTML = HS.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");

function count(b) {
  const t = +b.dataset.v, dec = +b.dataset.dec, s = b.dataset.s;
  if (reduced) { b.textContent = t.toFixed(dec) + s; return; }
  const st = performance.now();
  (function f(n) { const p = Math.min((n - st) / 1400, 1), e = 1 - Math.pow(1 - p, 3); b.textContent = (t * e).toFixed(dec) + s; if (p < 1) requestAnimationFrame(f); })(st);
}

/* platforms marquee */
$("#mq").innerHTML = [...PLATFORMS, ...PLATFORMS].map(p => `<span>${p}</span>`).join("");

/* gantt */
const g = $("#gantt");
const lo = Math.floor(Math.min(...ROLES.map(r => toIdx(r.start)), toIdx(EDU.start)) / 12) * 12;
const hi = nowIdx() + 3, span = hi - lo;
const axis = el("div", "g-axis");
for (let y = lo / 12; y * 12 <= hi; y++) { const s = el("span", "", y); s.style.left = ((y * 12 - lo) / span * 100) + "%"; axis.appendChild(s); }
g.appendChild(axis);
const lane = (label, sub, a, b, color, tipTxt, cls) => {
  const row = el("div", "g-row");
  row.appendChild(el("div", "g-lab", `${label}<small>${sub}</small>`));
  const tr = el("div", "g-track");
  const bar = el("div", "g-bar " + (cls || ""));
  bar.style.cssText = `left:${(a - lo) / span * 100}%;width:${(b - a + 1) / span * 100}%;--bc:${color}`;
  bar.tabIndex = 0; bar.setAttribute("aria-label", tipTxt);
  bar.addEventListener("mousemove", e => showTip(e.clientX, e.clientY, tipTxt));
  bar.addEventListener("mouseleave", hideTip);
  bar.addEventListener("focus", () => { const r = bar.getBoundingClientRect(); showTip(r.left, r.bottom, tipTxt); });
  bar.addEventListener("blur", hideTip);
  tr.appendChild(bar); row.appendChild(tr); g.appendChild(row);
};
byOrder.forEach((r, i) => lane(r.org, months(r) + " mo", toIdx(r.start), r.end ? toIdx(r.end) : nowIdx(), r.color,
  `${r.title} · ${fmt(r.start)} – ${r.end ? fmt(r.end) : "Present"}`, r.end ? "" : "live"));
lane("M.S. IT Eng.", "Concordia", toIdx(EDU.start), toIdx(EDU.end), "#64748b", `${EDU.degree} · ${fmt(EDU.start)} – ${fmt(EDU.end)}`, "edu");
$$(".g-bar").forEach((b, i) => b.style.transitionDelay = i * 180 + "ms");

/* heatmap */
const heat = $("#heat");
heat.appendChild(el("div"));
byOrder.forEach(r => heat.appendChild(el("div", "h", r.org)));
DOMS.forEach((d, i) => {
  heat.appendChild(el("div", "l", d));
  byOrder.forEach((r, j) => {
    const on = r.domains.includes(d);
    const c = el("div", "c" + (on ? " on" : ""));
    c.style.setProperty("--cc", r.color); c.style.transitionDelay = (i * 55 + j * 90) + "ms";
    c.title = `${r.org} · ${d}: ${on ? "mentioned" : "not mentioned"}`;
    heat.appendChild(c);
  });
});
heat.appendChild(el("div", "l muted", "Coverage"));
byOrder.forEach(r => heat.appendChild(el("div", "t", `${r.domains.length}/${DOMS.length}`)));

/* charts */
if (window.Chart) {
  Chart.defaults.color = "#8b97b1"; Chart.defaults.font.family = "Inter";
  const lazy = (id, cfg) => { const c = $(id); const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); new Chart(c, cfg); } }, { threshold: .3 }); o.observe(c); };
  const grad = (ctx, a, b) => { const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  lazy("#monthsChart", {
    type: "bar",
    data: { labels: byOrder.map(r => r.org), datasets: [{ data: byOrder.map(months), backgroundColor: c => grad(c, byOrder[c.dataIndex]?.color || "#fff", "rgba(255,255,255,.04)"), borderRadius: 10, borderSkipped: false, maxBarThickness: 64 }] },
    options: { maintainAspectRatio: false, animation: { duration: reduced ? 0 : 1400, easing: "easeOutQuart", delay: c => c.dataIndex * 200 },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.parsed.y + " months" } } },
      scales: { y: { beginAtZero: true, grid: { color: "rgba(255,255,255,.05)" }, border: { display: false }, title: { display: true, text: "Months, from resume dates" } }, x: { grid: { display: false }, border: { display: false } } } }
  });
} else {
  $$(".chart-box").forEach(b => b.innerHTML = '<p class="note">Chart could not load (offline).</p>');
}

/* tools */
TOOLS.forEach(t => { const d = el("button", "tool", `<b>${t.n}</b><p>${t.d}</p>`); d.onclick = () => d.classList.toggle("open"); $("#tools").appendChild(d); });

/* roles */
const rf = $("#roleFilters"), rg = $("#roleGrid");
const fb = (id, t) => {
  const b = el("button", "tab" + (id === "all" ? " on" : ""), t); b.setAttribute("role", "tab");
  b.onclick = () => { $$(".tab", rf).forEach(x => x.classList.remove("on")); b.classList.add("on"); $$(".role", rg).forEach(r => r.classList.toggle("hide", id !== "all" && r.dataset.id !== id)); };
  rf.appendChild(b);
};
fb("all", "All roles"); ROLES.forEach(r => fb(r.id, r.org));
ROLES.forEach(r => {
  const c = el("article", "role reveal", `
    <div class="role-top"><div><h4>${r.org}</h4><div class="sub">${r.title} · ${r.place}</div></div>
      <span class="when">${fmt(r.start)} – ${r.end ? fmt(r.end) : "Present"} · ${months(r)} mo</span></div>
    <div class="role-body"><ul>${r.bullets.map(b => `<li>${b}</li>`).join("")}</ul>
      <div class="mini-dom"><div class="lbl">Domains in this role</div>${DOMS.map(d => `<div class="${r.domains.includes(d) ? "on" : ""}"><i></i>${d}</div>`).join("")}</div></div>`);
  c.dataset.id = r.id; c.style.setProperty("--rc", r.color); rg.appendChild(c);
});

/* contact */
$("#copyEmail").onclick = e => {
  const m = e.currentTarget.dataset.email;
  (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(() => toast("Email copied"), () => toast(m));
};

/* reveal */
const arc = $("#gpaArc");
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const t = e.target; t.classList.add("in"); io.unobserve(t);
  $$("[data-v]", t).forEach(count);
  $$("u[data-w]", t).forEach(u => u.style.width = u.dataset.w + "%");
  if (t.contains(arc)) {
    arc.style.strokeDashoffset = 327 * (1 - EDU.gpa / 4);
    const v = $("#gpaVal"), st = performance.now();
    (function f(n) { const p = reduced ? 1 : Math.min((n - st) / 1600, 1); v.textContent = (EDU.gpa * (1 - Math.pow(1 - p, 3))).toFixed(1); if (p < 1) requestAnimationFrame(f); })(st);
  }
}), { threshold: .15 });
$$(".reveal").forEach(e => io.observe(e));

/* nav active link */
const links = $$("#navLinks a");
const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
$$("main section[id]").forEach(s => so.observe(s));
})();
