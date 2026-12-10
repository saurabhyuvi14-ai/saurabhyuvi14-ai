// Renders themed profile SVGs (hero, projects, stats) from data.json.
// Usage: node scripts/themes.mjs [theme|all] [outDir]
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from "node:fs";

const D = JSON.parse(readFileSync("data.json", "utf8"));
const CFG = JSON.parse(readFileSync("profile.json", "utf8")); // edit profile.json to change projects and org settings
const W = 880;
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const wrap = (t, max) => {
  const out = [""];
  for (const w of t.split(" ")) (out.at(-1) + " " + w).trim().length > max ? out.push(w) : (out[out.length - 1] = (out.at(-1) + " " + w).trim());
  return out;
};
const svg = (h, body, defs = "", style = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">\n<defs>${defs}<style>${style}</style></defs>\n${body}\n</svg>\n`;
const svgW = (w, h, body, defs = "", style = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n<defs>${defs}<style>${style}</style></defs>\n${body}\n</svg>\n`;
const pills = (x, y, items, draw) => { let px = x; return items.map((s) => { const w = s.length * 7 + 20, r = draw(px, y, w, s); px += w + 6; return r; }).join(""); };

/* ─────────── profile content (generic on purpose: no org/product names) ─────────── */
const HIDE_ORGS = []; // orgs counted in totals but never named
const P = {
  name: "Saurabh Kumar",
  role: "Full-Stack Developer · Open-Source Contributor",
  school: "CS @ Newton School of Technology",
  stack: ["TypeScript", "React", "Node.js", "MongoDB", "Python", "Kotlin"],
};
const PROJECTS = CFG.projects.map((p) => ({ n: p.name, tag: p.tag, t: p.tagline, d: p.description, s: p.stack, url: p.url }));
const ORG_LABEL = CFG.orgLabels || {};
const orgNames = D.orgs.filter((o) => !HIDE_ORGS.includes(o.name)).map((o) => ORG_LABEL[o.name] || o.name);
const orgCount = D.orgs.length;

// calendar helpers
const cal = D.calendar.slice(-364);
const dates = D.dates.slice(-364);
const weeks = Array.from({ length: 52 }, (_, w) => cal.slice(w * 7, w * 7 + 7));
const calMax = Math.max(1, ...cal);
const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / calMax) * 4)));
const heat = (x, y, s, g, colors, attrs = () => "") =>
  weeks.map((wk, wi) => wk.map((n, di) => `<rect x="${x + wi * (s + g)}" y="${y + di * (s + g)}" width="${s}" height="${s}" rx="${s / 4}" fill="${colors[level(n)]}" ${attrs(level(n))}/>`).join("")).join("");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const monthly = {}, weekday = Array(7).fill(0);
dates.forEach((d, i) => { const k = d.slice(0, 7); monthly[k] = (monthly[k] || 0) + cal[i]; weekday[new Date(d + "T00:00:00Z").getUTCDay()] += cal[i]; });
const months = Object.entries(monthly).slice(-12);
const topMonth = months.reduce((a, b) => (b[1] > a[1] ? b : a));
const topDay = DAYS[weekday.indexOf(Math.max(...weekday))];
const weekly = weeks.map((w) => w.reduce((s, n) => s + n, 0));
const daysOnGitHub = Math.floor((Date.now() - new Date(D.createdAt)) / 864e5);
const YEAR = D.updated.slice(0, 4);

/* ═══════════════════════ 1. METRO LINE ═══════════════════════ */
function metro() {
  const BG = "#0e1726", INK = "#f4f6fb", DIM = "#8a96ad", AMB = "#ffb000", L = ["#e4002b", "#00a650", "#ffb81c", "#0098d4", "#a05eb5"];
  const style = `svg{fill:${INK}}text{font-family:${SANS}}.m{font-family:${MONO}}
    .train{animation:ride 9s linear infinite}@keyframes ride{from{transform:translateX(0)}to{transform:translateX(700px)}}
    .ring{animation:ring 1.6s ease-out infinite;transform-origin:center;transform-box:fill-box}@keyframes ring{from{transform:scale(.6);opacity:1}to{transform:scale(2.2);opacity:0}}
    .flap{animation:flap 4s steps(1) infinite}@keyframes flap{0%,96%{opacity:1}97%{opacity:.2}}`;
  const badges = [["F", L[0]], ["O", L[1]], ["W", L[2]], ["N", L[3]]].map(([t, c], i) => `<circle cx="${650 + i * 50}" cy="70" r="20" fill="${c}"/><text x="${650 + i * 50}" y="77" text-anchor="middle" font-size="20" font-weight="800">${t}</text>`).join("");
  const stops = [["git init", D.createdAt.slice(0, 4)], ["first upstream PR", "open source"], ["Hacktoberfest", "winner"], ["CodeDay", "winner"], ["Wise Laundry", "ships to prod"], ["next stop", "your team"]];
  const sx = (i) => 90 + i * 140;
  const seg = stops.slice(1).map((_, i) => `<line x1="${sx(i)}" y1="230" x2="${sx(i + 1)}" y2="230" stroke="${L[i % 5]}" stroke-width="12" stroke-linecap="round"/>`).join("");
  const st = stops.map(([a, b], i) => {
    const up = i % 2 === 0, last = i === stops.length - 1;
    return `${last ? `<circle class="ring" cx="${sx(i)}" cy="230" r="14" fill="none" stroke="${L[2]}" stroke-width="3"/>` : ""}
<circle cx="${sx(i)}" cy="230" r="${last ? 13 : 10}" fill="${INK}" stroke="${BG}" stroke-width="4"/>
<text x="${sx(i)}" y="${up ? 200 : 272}" text-anchor="middle" font-size="14" font-weight="700">${esc(a)}</text>
<text x="${sx(i)}" y="${up ? 184 : 290}" text-anchor="middle" font-size="11" fill="${DIM}" class="m">${esc(b)}</text>`;
  }).join("");
  const hero = svg(320, `<rect width="${W}" height="320" rx="16" fill="${BG}"/>
<rect x="24" y="24" width="${W - 48}" height="96" rx="10" fill="#060b14"/><rect x="24" y="112" width="${W - 48}" height="8" fill="${L[0]}"/>
<text x="48" y="80" font-size="46" font-weight="800" letter-spacing="-1">${esc(P.name)}</text>
<text x="48" y="104" font-size="13" fill="${DIM}">${esc(P.role)}</text>${badges}
<text x="48" y="152" font-size="11" fill="${DIM}" class="m" letter-spacing="2">THE SAURABH LINE · ALL STATIONS</text>
${seg}<g class="train"><rect x="72" y="222" width="36" height="16" rx="8" fill="${INK}"/><rect x="78" y="226" width="7" height="6" rx="1" fill="${BG}"/><rect x="89" y="226" width="7" height="6" rx="1" fill="${BG}"/></g>${st}`, "", style);

  let b = `<rect width="${W}" height="420" rx="16" fill="${BG}"/>
<text x="32" y="44" font-size="11" fill="${DIM}" class="m" letter-spacing="2">LINE MAP · WHAT I'VE BUILT</text>`;
  PROJECTS.forEach((p, i) => {
    const x = 24 + (i % 2) * 420, y = 64 + Math.floor(i / 2) * 172, c = L[i];
    b += `<rect x="${x}" y="${y}" width="408" height="160" rx="12" fill="#152036" stroke="#22314d"/>
<rect x="${x}" y="${y}" width="8" height="160" rx="4" fill="${c}"/>
<circle cx="${x + 40}" cy="${y + 36}" r="17" fill="${c}"/><text x="${x + 40}" y="${y + 42}" text-anchor="middle" font-size="16" font-weight="800">${i + 1}</text>
<text x="${x + 68}" y="${y + 34}" font-size="20" font-weight="800">${esc(p.n)}</text>
<text x="${x + 68}" y="${y + 52}" font-size="10" fill="${c}" class="m" letter-spacing="1.5">${esc(p.tag)} · ${esc(p.t.toUpperCase())}</text>
${wrap(p.d, 56).map((l, j) => `<text x="${x + 24}" y="${y + 84 + j * 18}" font-size="13" fill="#c7cfdd">${esc(l)}</text>`).join("")}
${pills(x + 24, y + 124, p.s, (px, py, w, s) => `<rect x="${px}" y="${py}" width="${w}" height="22" rx="11" fill="none" stroke="${c}"/><text x="${px + w / 2}" y="${py + 15}" text-anchor="middle" font-size="11">${esc(s)}</text>`)}`;
  });
  b += `<text x="32" y="404" font-size="11" fill="${DIM}" class="m">⇄ interchange: ${P.stack.map(esc).join(" · ")}</text>`;
  const projects = svg(420, b, "", style);

  const rows = [
    [D.total, "Contributions · last year", "ON TIME", L[1]],
    [D.commits, "Commits", "ON TIME", L[1]],
    [D.prs, "Pull requests opened", "DEPARTED", INK],
    [D.merged, "Pull requests merged", "ARRIVED ✓", L[1]],
    [D.upstream.total, `Open-source PRs · ${orgCount} orgs`, `${D.upstream.open} IN REVIEW`, AMB],
    [D.streak.longest, "Longest streak · days", `NOW ${D.streak.current}`, AMB],
  ];
  const cell = (x, y, ch) => `<rect x="${x}" y="${y}" width="22" height="30" rx="3" fill="#1a1a1a"/><line x1="${x}" y1="${y + 15}" x2="${x + 22}" y2="${y + 15}" stroke="#000" stroke-width="1.5"/><text x="${x + 11}" y="${y + 22}" text-anchor="middle" font-size="19" font-weight="700" fill="${AMB}" class="m">${esc(ch)}</text>`;
  let s = `<rect width="${W}" height="530" rx="16" fill="#050505"/>
<rect x="24" y="24" width="${W - 48}" height="40" rx="6" fill="${L[2]}"/><text x="44" y="50" font-size="16" font-weight="800" fill="#111">DEPARTURES</text>
<text x="${W - 44}" y="50" text-anchor="end" font-size="12" font-weight="700" fill="#111" class="m">PLATFORM ${esc(D.user)} · ${D.updated}</text>
<text x="44" y="90" font-size="10" fill="#777" class="m" letter-spacing="2">COUNT</text><text x="170" y="90" font-size="10" fill="#777" class="m" letter-spacing="2">DESTINATION</text><text x="${W - 44}" y="90" text-anchor="end" font-size="10" fill="#777" class="m" letter-spacing="2">STATUS</text>`;
  rows.forEach(([v, dest, stat, col], i) => {
    const y = 102 + i * 42;
    [...String(v).padStart(4, " ")].forEach((ch, j) => (s += cell(44 + j * 26, y, ch)));
    s += `<text x="170" y="${y + 21}" font-size="16" font-weight="600">${esc(dest)}</text><text class="flap m" x="${W - 44}" y="${y + 21}" text-anchor="end" font-size="13" font-weight="700" fill="${col}">${esc(stat)}</text>
<line x1="44" y1="${y + 37}" x2="${W - 44}" y2="${y + 37}" stroke="#1c1c1c"/>`;
  });
  s += `<text x="44" y="372" font-size="10" fill="#777" class="m" letter-spacing="2">SERVICE FREQUENCY · LAST 52 WEEKS</text>`;
  s += heat(44, 382, 12, 3.3, ["#1a1a1a", "#4d3500", "#8a5f00", "#c98a00", AMB]);
  s += `<text x="44" y="510" font-size="12" fill="#999">Calling at: ${orgNames.map(esc).join(" · ")} and more</text>`;
  return { hero, projects, stats: svg(530, s, "", style) };
}

/* ═══════════════════════ 2. CIRCUIT BOARD ═══════════════════════ */
function pcb() {
  const BG = "#0a3326", CU = "#c9a227", SILK = "#e9f5ee", DIM = "#7fae98", CHIP = "#121614";
  const style = `svg{fill:${SILK}}text{font-family:${MONO}}
    .pulse{stroke-dasharray:14 400;animation:pl 3s linear infinite}@keyframes pl{from{stroke-dashoffset:414}to{stroke-dashoffset:0}}
    .led{animation:led 1.4s steps(1) infinite}@keyframes led{50%{opacity:.25}}`;
  const defs = `<pattern id="via" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="1.6" fill="#11483a"/></pattern>
<filter id="gl"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const board = (h) => `<rect width="${W}" height="${h}" rx="16" fill="${BG}"/><rect width="${W}" height="${h}" rx="16" fill="url(#via)"/>
<rect x="6" y="6" width="${W - 12}" height="${h - 12}" rx="12" fill="none" stroke="#155443" stroke-width="2"/>
${[[22, 22], [W - 22, 22], [22, h - 22], [W - 22, h - 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${CU}" stroke-width="3"/>`).join("")}`;
  const trace = (d, delay = 0) => `<path d="${d}" fill="none" stroke="${CU}" stroke-width="3" stroke-linejoin="round"/><path class="pulse" style="animation-delay:${delay}s" d="${d}" fill="none" stroke="#fff6b0" stroke-width="3" filter="url(#gl)"/>`;
  const pad = (x, y, label, anchor) => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="3" fill="${CU}"/><text x="${anchor === "end" ? x - 18 : x + 18}" y="${y + 5}" font-size="13" text-anchor="${anchor}" font-weight="700">${esc(label)}</text>`;

  const cx = 240, cw = 400, cy = 100, ch = 130;
  let h = board(330);
  P.stack.slice(0, 3).forEach((s, i) => { const y = 125 + i * 40; h += trace(`M${cx} ${y} H${cx - 50 + i * 12} V${90 + i * 75} H150`, i * 0.5) + pad(150, 90 + i * 75, s, "end"); });
  P.stack.slice(3, 6).forEach((s, i) => { const y = 125 + i * 40; h += trace(`M${cx + cw} ${y} H${cx + cw + 50 - i * 12} V${90 + i * 75} H730`, 0.25 + i * 0.5) + pad(730, 90 + i * 75, s, "start"); });
  for (let i = 0; i < 12; i++) h += `<rect x="${cx + 22 + i * 31}" y="${cy - 10}" width="12" height="10" fill="${CU}"/><rect x="${cx + 22 + i * 31}" y="${cy + ch}" width="12" height="10" fill="${CU}"/>`;
  h += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="8" fill="${CHIP}" stroke="#2a302d"/>
<circle cx="${cx + 20}" cy="${cy + 20}" r="6" fill="#222826"/>
<text x="${cx + cw / 2}" y="${cy + 62}" text-anchor="middle" font-size="34" font-weight="800" letter-spacing="1">${esc(P.name.toUpperCase())}</text>
<text x="${cx + cw / 2}" y="${cy + 88}" text-anchor="middle" font-size="12" fill="${DIM}">FULL-STACK · OPEN SOURCE · NST</text>
<text x="${cx + cw / 2}" y="${cy + 112}" text-anchor="middle" font-size="10" fill="#4f6b5e">SK-${YEAR} · REV ${D.updated.replace(/-/g, ".")}</text>
<text x="${cx}" y="${cy - 22}" font-size="11" fill="${DIM}">U1</text>
<circle class="led" cx="50" cy="296" r="6" fill="#ff4d4d" filter="url(#gl)"/><text x="64" y="300" font-size="10" fill="${DIM}">PWR</text>
<circle class="led" style="animation-delay:.7s" cx="110" cy="296" r="6" fill="#4dff88" filter="url(#gl)"/><text x="124" y="300" font-size="10" fill="${DIM}">OPEN TO INTERNSHIPS</text>
<text x="${W - 40}" y="300" text-anchor="end" font-size="10" fill="${DIM}">${esc(P.role.toUpperCase())}</text>`;
  const hero = svg(330, h, defs, style);

  let p = board(440) + `<text x="40" y="46" font-size="11" fill="${DIM}" letter-spacing="2">BILL OF MATERIALS · WHAT I'VE BUILT</text>`;
  p += trace(`M440 60 V420`, 0) + trace(`M30 245 H850`, 1);
  PROJECTS.forEach((q, i) => {
    const x = 40 + (i % 2) * 420, y = 66 + Math.floor(i / 2) * 186, w = 380, hh = 150;
    for (let k = 0; k < 5; k++) p += `<rect x="${x - 8}" y="${y + 20 + k * 26}" width="8" height="10" fill="${CU}"/><rect x="${x + w}" y="${y + 20 + k * 26}" width="8" height="10" fill="${CU}"/>`;
    p += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="${CHIP}" stroke="#2a302d"/>
<text x="${x + 18}" y="${y + 26}" font-size="10" fill="#4dff88">U${i + 2} · ${esc(q.tag)}</text>
<text x="${x + 18}" y="${y + 52}" font-size="21" font-weight="800">${esc(q.n)}</text>
${wrap(q.d, 46).map((l, j) => `<text x="${x + 18}" y="${y + 76 + j * 17}" font-size="12" fill="#b9cbc2">${esc(l)}</text>`).join("")}
<text x="${x + 18}" y="${y + 136}" font-size="11" fill="${CU}">⏚ ${q.s.map(esc).join(" · ")}</text>`;
  });
  const projects = svg(440, p, defs, style);

  const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcfgd", " ": "" };
  const digit = (x, y, c, w = 22, hh = 40, col = "#ff3b3b") => {
    const t = 4, m = hh / 2, on = SEG[c] || "";
    const seg = { a: [x + t, y, w - 2 * t, t], d: [x + t, y + hh - t, w - 2 * t, t], g: [x + t, y + m - t / 2, w - 2 * t, t], f: [x, y + t, t, m - t], b: [x + w - t, y + t, t, m - t], e: [x, y + m, t, m - t], c: [x + w - t, y + m, t, m - t] };
    return Object.entries(seg).map(([k, [a, b2, cc, d]]) => `<rect x="${a}" y="${b2}" width="${cc}" height="${d}" rx="1.5" fill="${col}" opacity="${on.includes(k) ? 1 : 0.08}"${on.includes(k) ? ' filter="url(#gl)"' : ""}/>`).join("");
  };
  const readout = (x, y, v, label) => `<rect x="${x}" y="${y}" width="190" height="86" rx="8" fill="#070908" stroke="#2a302d"/>
${[...String(v).padStart(4, " ")].map((c, i) => digit(x + 22 + i * 38, y + 14, c)).join("")}
<text x="${x + 14}" y="${y + 76}" font-size="10" fill="${DIM}" letter-spacing="1.5">${esc(label)}</text>`;
  let s = board(400) + `<text x="40" y="46" font-size="11" fill="${DIM}" letter-spacing="2">DIAGNOSTICS · LIVE FROM GITHUB</text>`;
  [[D.total, "CONTRIBUTIONS"], [D.commits, "COMMITS"], [D.prs, "PULL REQUESTS"], [D.merged, "MERGED"]].forEach(([v, l], i) => (s += readout(40 + i * 202, 62, v, l)));
  s += `<text x="40" y="186" font-size="11" fill="${DIM}" letter-spacing="2">LED MATRIX · 52 WEEKS OF COMMITS</text>`;
  s += heat(40, 198, 11, 3.5, ["#0f2a20", "#1f6b45", "#2fae66", "#4dff88", "#c8ffd9"], (lv) => (lv >= 3 ? 'filter="url(#gl)"' : ""));
  s += `<text x="40" y="330" font-size="11" fill="${DIM}" letter-spacing="2">UPSTREAM BUS · ${D.upstream.total} PRS · ${orgCount} ORGS</text>`;
  s += pills(40, 344, [...orgNames, "+ more"], (px, py, w, n) => `<rect x="${px}" y="${py}" width="${w}" height="26" rx="4" fill="none" stroke="${CU}" stroke-width="2"/><text x="${px + w / 2}" y="${py + 17}" text-anchor="middle" font-size="12">${esc(n)}</text>`);
  s += `<text x="${W - 40}" y="361" text-anchor="end" font-size="11" fill="${DIM}">STREAK ${D.streak.current}d / BEST ${D.streak.longest}d</text>`;
  return { hero, projects, stats: svg(400, s, defs, style) };
}

/* ═══════════════════════ 3. MISSION CONTROL ═══════════════════════ */
function mission() {
  const BG = "#04060d", INK = "#eef3ff", DIM = "#6f7da0", CY = "#5ee7ff", OR = "#ff8a3d", GR = "#3dff8a";
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const stars = (w, h, n) => Array.from({ length: n }, (_, i) => `<circle cx="${(rnd() * w).toFixed(1)}" cy="${(rnd() * h).toFixed(1)}" r="${(rnd() * 1.3 + 0.3).toFixed(2)}" fill="#fff" opacity="${(rnd() * 0.6 + 0.2).toFixed(2)}"${i % 6 === 0 ? ` class="tw" style="animation-delay:${(rnd() * 3).toFixed(1)}s"` : ""}/>`).join("");
  const style = `svg{fill:${INK}}text{font-family:${SANS}}.m{font-family:${MONO}}
    .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.05}}
    .spin{animation:sp 30s linear infinite;transform-origin:150px 160px}@keyframes sp{to{transform:rotate(360deg)}}
    .blink{animation:bl 1.2s steps(1) infinite}@keyframes bl{50%{opacity:.2}}
    .dash{stroke-dasharray:6 8;animation:da 1.4s linear infinite}@keyframes da{to{stroke-dashoffset:-28}}
    .ping{animation:pg 2s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes pg{from{transform:scale(.5);opacity:.9}to{transform:scale(2.4);opacity:0}}`;
  const defs = `<radialGradient id="patch" cx=".4" cy=".35"><stop offset="0" stop-color="#2b3b7a"/><stop offset="1" stop-color="#0b1030"/></radialGradient>
<radialGradient id="planet" cx=".35" cy=".35"><stop offset="0" stop-color="${OR}"/><stop offset="1" stop-color="#7a2a00"/></radialGradient>
<radialGradient id="core" cx=".4" cy=".35"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="${OR}"/><stop offset="1" stop-color="#7a2a00"/></radialGradient>
<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CY}" stop-opacity=".45"/><stop offset="1" stop-color="${CY}" stop-opacity="0"/></linearGradient>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const ticks = (x, y, w, h, c = CY) => `<path d="M${x} ${y + 12}V${y}H${x + 12}M${x + w - 12} ${y}H${x + w}V${y + 12}M${x + w} ${y + h - 12}V${y + h}H${x + w - 12}M${x + 12} ${y + h}H${x}V${y + h - 12}" fill="none" stroke="${c}" stroke-width="1.5"/>`;
  const label = (x, y, t, c = CY) => `<text x="${x}" y="${y}" font-size="11" fill="${c}" class="m" letter-spacing="3">${esc(t)}</text>`;
  const frame = (w, h, n, body) => svgW(w, h, `<rect width="${w}" height="${h}" rx="16" fill="${BG}"/>${stars(w, h, n)}${body}`, defs, style);

  /* hero: patch + name + live ticker */
  const feed = [`${D.total} contributions this year`, `${D.merged} pull requests merged`, `${D.upstream.total} open-source PRs across ${orgCount} orgs`, `${D.streak.longest}-day best streak`, "Wise Laundry live in production", "Hacktoberfest @ NST winner", "CodeDay Hackathon winner", "open to software engineering internships"];
  const feedStr = "   ◉   " + feed.join("   ◉   ");
  const feedW = Math.round(feedStr.length * 7.22);
  const hero = frame(W, 340, 140, `
<clipPath id="tick"><rect x="0" y="300" width="${W}" height="40"/></clipPath>
<path id="arcT" d="M70 160 A80 80 0 0 1 230 160" fill="none"/><path id="arcB" d="M62 160 A88 88 0 0 0 238 160" fill="none"/>
<ellipse cx="150" cy="160" rx="140" ry="48" fill="none" stroke="${DIM}" stroke-opacity=".5" stroke-dasharray="3 5" transform="rotate(-18 150 160)"/>
<circle cx="150" cy="160" r="108" fill="none" stroke="${CY}" stroke-opacity=".35"/>
<circle cx="150" cy="160" r="96" fill="url(#patch)" stroke="${INK}" stroke-width="3"/>
<circle cx="150" cy="160" r="66" fill="none" stroke="${INK}" stroke-opacity=".4"/>
<text font-size="13" font-weight="800" letter-spacing="4"><textPath href="#arcT" startOffset="50%" text-anchor="middle">SAURABH KUMAR</textPath></text>
<text font-size="10" font-weight="700" letter-spacing="3" fill="${CY}" dy="4"><textPath href="#arcB" startOffset="50%" text-anchor="middle">★ OPEN SOURCE · FULL STACK ★</textPath></text>
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="2.4s" repeatCount="indefinite"/>
<path d="M150 114 C162 128 166 148 164 174 L136 174 C134 148 138 128 150 114Z" fill="${INK}"/><circle cx="150" cy="144" r="7" fill="#0b1030" stroke="${CY}" stroke-width="2"/>
<path d="M136 164 L124 182 L137 178Z M164 164 L176 182 L163 178Z" fill="${OR}"/><path d="M142 176 L150 198 L158 176Z" fill="${OR}"><animate attributeName="opacity" values="1;.4;1" dur=".3s" repeatCount="indefinite"/></path></g>
<g class="spin"><circle cx="150" cy="44" r="9" fill="url(#planet)"/></g>
${label(300, 92, `MISSION CONTROL · ${D.user}`)}
<text x="298" y="138" font-size="40" font-weight="800" letter-spacing="-1">${esc(P.name)}</text>
<text x="300" y="168" font-size="17" fill="#c9d3ee">${esc(P.role)}</text>
<text x="300" y="192" font-size="14" fill="${DIM}">${esc(P.school)}</text>
<rect x="300" y="214" width="262" height="30" rx="15" fill="#0c1a22" stroke="${CY}" stroke-opacity=".5"/>
<circle class="blink" cx="320" cy="229" r="5" fill="${GR}"/><text x="334" y="234" font-size="12" class="m">STATUS: NOMINAL · OPEN TO WORK</text>
<text x="${W - 28}" y="40" text-anchor="end" font-size="11" fill="${DIM}" class="m">T+${daysOnGitHub} DAYS SINCE LAUNCH</text>
<text x="${W - 28}" y="58" text-anchor="end" font-size="11" fill="${DIM}" class="m">LAST SYNC ${D.updated}</text>
<rect x="0" y="300" width="${W}" height="40" fill="#0a1020"/><line x1="0" y1="300" x2="${W}" y2="300" stroke="${CY}" stroke-opacity=".4"/>
<rect x="0" y="300" width="96" height="40" fill="${CY}"/><text x="48" y="325" text-anchor="middle" font-size="12" font-weight="800" fill="${BG}" class="m">LIVE FEED</text>
<g clip-path="url(#tick)"><g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-feedW} 0" dur="${Math.round(feedW / 45)}s" repeatCount="indefinite"/>
<text x="110" y="325" font-size="12" class="m" fill="#c9d3ee" xml:space="preserve">${esc(feedStr + feedStr)}</text></g></g>
<rect x="96" y="300" width="14" height="40" fill="#0a1020"/>`);

  /* flight path timeline */
  const P0 = [60, 250], P1 = [330, 255], P2 = [560, 190], P3 = [830, 70];
  const bez = (t) => [0, 1].map((k) => (1 - t) ** 3 * P0[k] + 3 * (1 - t) ** 2 * t * P1[k] + 3 * (1 - t) * t ** 2 * P2[k] + t ** 3 * P3[k]);
  const pathD = `M${P0} C${P1} ${P2} ${P3}`;
  const ms = [
    [0.02, "SEP 2025", "Launch", "git init on GitHub"],
    [0.19, "OCT 2025", "First contact", "first upstream PR merged"],
    [0.38, "FEB 2026", "CodeDay win", "FixMyArea takes first"],
    [0.56, "MAR 2026", "Wider orbit", "sktime · Open Food Facts"],
    [0.71, "OCT 2026", "Open source contributions", "Mifos Initiative"],
    [0.85, "NOV 2026", "Wise Laundry", "ships to production"],
    [0.98, "NEXT", "Your team", "open to internships"],
  ];
  let fp = `${label(32, 44, "FLIGHT PATH · MISSION TIMELINE")}
<path d="${pathD}" fill="none" stroke="#16213d" stroke-width="10" stroke-linecap="round"/>
<path d="${pathD}" fill="none" stroke="${CY}" stroke-width="2" class="dash" filter="url(#glow)"/>`;
  ms.forEach(([t, date, title, sub], i) => {
    const [x, y] = bez(t), up = i % 2 === 1, last = i === ms.length - 1;
    const ty = up ? y - 62 : y + 30, anchor = i === 0 ? "start" : last ? "end" : "middle", lx = i === 0 ? x - 6 : last ? x + 6 : x;
    fp += `${last ? `<circle class="ping" cx="${x}" cy="${y}" r="10" fill="none" stroke="${OR}" stroke-width="2"/>` : ""}
<circle cx="${x}" cy="${y}" r="${last ? 8 : 6}" fill="${last ? OR : BG}" stroke="${last ? OR : CY}" stroke-width="2.5"/>
<text x="${lx}" y="${ty}" text-anchor="${anchor}" font-size="10" fill="${last ? OR : CY}" class="m" letter-spacing="1.5">${esc(date)}</text>
<text x="${lx}" y="${ty + 18}" text-anchor="${anchor}" font-size="14" font-weight="800">${esc(title)}</text>
<text x="${lx}" y="${ty + 34}" text-anchor="${anchor}" font-size="11" fill="${DIM}">${esc(sub)}</text>`;
  });
  fp += `<g filter="url(#glow)"><path d="M12 0 L-8 -6 L-4 0 L-8 6Z" fill="${INK}"/><path d="M-5 -2 L-14 0 L-5 2Z" fill="${OR}"><animate attributeName="opacity" values="1;.3;1" dur=".25s" repeatCount="indefinite"/></path>
<animateMotion dur="11s" repeatCount="indefinite" rotate="auto" path="${pathD}"/></g>`;
  const trajectory = frame(W, 320, 90, fp);

  /* tech stack in orbit */
  const cx = 230, cy = 236;
  const rings = [[62, 18, ["TypeScript", "React"]], [106, 30, ["Node.js", "Express", "MongoDB"]], [150, 46, ["Python", "Kotlin", "Three.js", "Git"]]];
  let ob = `${label(32, 44, "SYSTEMS IN ORBIT · TECH STACK")}`;
  rings.forEach(([r, dur, items], ri) => {
    ob += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${CY}" stroke-opacity="${0.35 - ri * 0.08}" stroke-dasharray="2 6"/>`;
    ob += `<g><animateTransform attributeName="transform" type="rotate" from="${ri * 40} ${cx} ${cy}" to="${ri * 40 + (ri % 2 ? -360 : 360)} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
    items.forEach((name, k) => {
      const a = (k / items.length) * 2 * Math.PI, px = +(cx + r * Math.cos(a)).toFixed(1), py = +(cy + r * Math.sin(a)).toFixed(1), col = [CY, OR, GR, "#c792ff"][k % 4];
      ob += `<g><animateTransform attributeName="transform" type="rotate" from="${-ri * 40} ${px} ${py}" to="${-ri * 40 - (ri % 2 ? -360 : 360)} ${px} ${py}" dur="${dur}s" repeatCount="indefinite"/>
<circle cx="${px}" cy="${py}" r="7" fill="${col}" filter="url(#glow)"/>
<rect x="${px - name.length * 3.7 - 8}" y="${py + 11}" width="${name.length * 7.4 + 16}" height="20" rx="10" fill="#0a1020" stroke="${col}" stroke-opacity=".6"/>
<text x="${px}" y="${py + 25}" text-anchor="middle" font-size="11" class="m">${esc(name)}</text></g>`;
    });
    ob += `</g>`;
  });
  ob += `<circle cx="${cx}" cy="${cy}" r="30" fill="url(#core)" filter="url(#glow)"/><text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="18" font-weight="900" fill="${BG}">SK</text>`;
  const groups = [["FRONTEND", "TypeScript · React · Three.js · Tailwind", CY], ["BACKEND", "Node.js · Express · MongoDB · REST", OR], ["LANGUAGES", "TypeScript · JavaScript · Python · Kotlin", GR], ["SHIPPING", "Git · GitHub Actions · Vercel", "#c792ff"]];
  groups.forEach(([g, list, col], i) => {
    const y = 112 + i * 70;
    ob += `<rect x="470" y="${y}" width="380" height="54" rx="6" fill="#0a1020"/>${ticks(470, y, 380, 54, col)}
<circle cx="490" cy="${y + 20}" r="4" fill="${col}"/><text x="502" y="${y + 24}" font-size="10" fill="${col}" class="m" letter-spacing="2">${g}</text>
<text x="490" y="${y + 43}" font-size="13" fill="#c9d3ee">${esc(list)}</text>`;
  });
  const orbit = frame(W, 430, 80, ob);

  /* project cards: one SVG each so every card is its own link */
  const CW = 432, CH = 200;
  const cards = {};
  PROJECTS.forEach((q, i) => {
    const c = i % 2 ? OR : CY;
    cards[`card-${i + 1}`] = frame(CW, CH, 25, `${ticks(10, 10, CW - 20, CH - 20, c)}
<text x="28" y="40" font-size="10" fill="${c}" class="m" letter-spacing="2">PAYLOAD 0${i + 1} · ${esc(q.tag)}</text>
<circle cx="${CW - 34}" cy="36" r="4" fill="${GR}" class="blink" style="animation-delay:${i * 0.3}s"/><text x="${CW - 44}" y="40" text-anchor="end" font-size="10" fill="${GR}" class="m">LIVE</text>
<text x="28" y="72" font-size="22" font-weight="800">${esc(q.n)}</text>
<text x="28" y="92" font-size="12" fill="${DIM}">${esc(q.t)}</text>
${wrap(q.d, 56).slice(0, 3).map((l, j, arr) => `<text x="28" y="${118 + j * 17}" font-size="13" fill="#c9d3ee">${esc(l)}</text>`).join("")}
<text x="28" y="${CH - 26}" font-size="11" fill="${c}" class="m">SYSTEMS › ${q.s.map(esc).join(" / ")}</text>
<text x="${CW - 28}" y="${CH - 26}" text-anchor="end" font-size="11" font-weight="800" fill="${INK}" class="m">OPEN ↗</text>`);
  });

  /* telemetry + star map */
  let s = `${label(32, 44, "TELEMETRY · LIVE FROM GITHUB")}`;
  const O = D.orgs.filter((o) => !(CFG.telemetryHideOrgs || []).includes(o.name)), tot = O.reduce((t, o) => ({ m: t.m + o.merged, o: t.o + o.open, c: t.c + o.closed }), { m: 0, o: 0, c: 0 });
  const ph = 92 + O.length * 34, maxN = Math.max(1, ...O.map((o) => o.merged + o.open + o.closed));
  s += `<rect x="24" y="62" width="832" height="${ph}" rx="6" fill="#0a1020"/>${ticks(24, 62, 832, ph)}
${label(44, 88, "OPEN-SOURCE PULL REQUESTS · BY ORGANIZATION", DIM)}
<text x="44" y="116" font-size="10" fill="${DIM}" class="m" letter-spacing="1.5">ORGANIZATION</text>
<text x="660" y="116" text-anchor="end" font-size="10" fill="${GR}" class="m" letter-spacing="1.5">MERGED</text>
<text x="745" y="116" text-anchor="end" font-size="10" fill="${OR}" class="m" letter-spacing="1.5">OPEN</text>
<text x="830" y="116" text-anchor="end" font-size="10" fill="#8a93b8" class="m" letter-spacing="1.5">CLOSED</text>`;
  O.forEach((o, i) => {
    const y = 146 + i * 34, u = 260 / maxN;
    const bar = (x, w, col) => (w ? `<rect x="${x}" y="${y - 12}" width="${w}" height="14" rx="3" fill="${col}"/>` : "");
    s += `<line x1="44" y1="${y - 26}" x2="836" y2="${y - 26}" stroke="#16213d"/>
<text x="44" y="${y}" font-size="15" font-weight="700">${esc(ORG_LABEL[o.name] || o.name)}</text>
${bar(290, o.merged * u, GR)}${bar(290 + o.merged * u, o.open * u, OR)}${bar(290 + (o.merged + o.open) * u, o.closed * u, "#3a4466")}
<text x="660" y="${y}" text-anchor="end" font-size="18" font-weight="800" fill="${GR}" class="m">${o.merged}</text>
<text x="745" y="${y}" text-anchor="end" font-size="18" font-weight="800" fill="${OR}" class="m">${o.open}</text>
<text x="830" y="${y}" text-anchor="end" font-size="18" font-weight="800" fill="#8a93b8" class="m">${o.closed}</text>`;
  });
  const ty0 = 146 + O.length * 34;
  s += `<line x1="44" y1="${ty0 - 22}" x2="836" y2="${ty0 - 22}" stroke="${CY}" stroke-opacity=".4"/>
<text x="44" y="${ty0 + 2}" font-size="12" class="m" fill="${CY}" letter-spacing="2">TOTAL · ${O.length} ORGS</text>
<text x="660" y="${ty0 + 2}" text-anchor="end" font-size="18" font-weight="800" fill="${GR}" class="m">${tot.m}</text>
<text x="745" y="${ty0 + 2}" text-anchor="end" font-size="18" font-weight="800" fill="${OR}" class="m">${tot.o}</text>
<text x="830" y="${ty0 + 2}" text-anchor="end" font-size="18" font-weight="800" fill="#8a93b8" class="m">${tot.c}</text>`;
  const off = 62 + ph + 16 - 162;
  s += `<g transform="translate(0 ${off})">`;
  // star map: each day is a star, consecutive active days are joined like constellations
  const sy = 190, sp = 15.6;
  s += `<rect x="24" y="162" width="832" height="170" rx="6" fill="#060a16"/>${ticks(24, 162, 832, 170)}
${label(40, 184, "STAR MAP · EVERY STAR IS A DAY I SHIPPED CODE", DIM)}`;
  const pos = cal.map((n, i) => { const w = Math.floor(i / 7), d = i % 7; return [+(46 + w * sp + (rnd() - 0.5) * 5).toFixed(1), +(sy + 16 + d * 17 + (rnd() - 0.5) * 5).toFixed(1), n]; });
  for (let i = 1; i < pos.length; i++) if (pos[i][2] && pos[i - 1][2]) s += `<line x1="${pos[i - 1][0]}" y1="${pos[i - 1][1]}" x2="${pos[i][0]}" y2="${pos[i][1]}" stroke="${CY}" stroke-opacity=".35"/>`;
  pos.forEach(([x, y, n], i) => {
    const lv = level(n);
    s += lv === 0 ? `<circle cx="${x}" cy="${y}" r=".8" fill="#2a3557"/>`
      : `<circle cx="${x}" cy="${y}" r="${1.4 + lv * 0.9}" fill="${lv >= 3 ? "#fff" : CY}" filter="url(#glow)"${lv >= 2 ? ` class="tw" style="animation-delay:${(i % 9) * 0.35}s"` : ""}/>`;
  });
  // weekly trajectory chart
  const gx = 40, gy = 370, gw = 800, gh = 110, mx = Math.max(1, ...weekly);
  const pts = weekly.map((v, i) => [+(gx + (i / 51) * gw).toFixed(1), +(gy + gh - (v / mx) * gh).toFixed(1)]);
  s += `<rect x="24" y="346" width="832" height="166" rx="6" fill="#0a1020"/>${ticks(24, 346, 832, 166)}
${label(40, 364, "WEEKLY THRUST · CONTRIBUTIONS PER WEEK", DIM)}`;
  for (let i = 1; i <= 4; i++) s += `<line x1="${gx}" y1="${gy + (i * gh) / 4}" x2="${gx + gw}" y2="${gy + (i * gh) / 4}" stroke="#16213d"/>`;
  s += `<path d="M${gx} ${gy + gh} L${pts.map((q) => q.join(" ")).join(" L")} L${gx + gw} ${gy + gh}Z" fill="url(#area)"/>
<path d="M${pts.map((q) => q.join(" ")).join(" L")}" fill="none" stroke="${CY}" stroke-width="2"/>
<circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="5" fill="${OR}" class="blink"/>
<text x="${gx + gw}" y="${gy + gh + 22}" text-anchor="end" font-size="10" fill="${DIM}" class="m">NOW · PEAK ${mx}/WK</text><text x="${gx}" y="${gy + gh + 22}" font-size="10" fill="${DIM}" class="m">52 WEEKS AGO</text>`;
  s += `<text x="32" y="544" font-size="12" fill="#c9d3ee">Streak ${D.streak.current}d (best ${D.streak.longest}d)   ·   ${D.total} contributions in the last year</text></g>`;
  const stats = frame(W, 566 + off, 60, s);

  /* comms buttons: separate SVGs so each one is a link */
  const btn = (cap, text, col) => svgW(272, 56, `<rect x="1" y="1" width="270" height="54" rx="8" fill="#0a1020" stroke="${col}" stroke-opacity=".7"/>
<circle cx="24" cy="28" r="5" fill="${col}" class="blink"/><text x="40" y="23" font-size="9" fill="${DIM}" class="m" letter-spacing="2">${esc(cap)}</text>
<text x="40" y="41" font-size="14" font-weight="800" class="m" letter-spacing="1.5">${esc(text)}</text>
<text x="250" y="35" text-anchor="end" font-size="18" font-weight="800" fill="${col}">›</text>`, "", style);
  return { hero, trajectory, orbit, ...cards, stats, "btn-linkedin": btn("OPEN CHANNEL", "LINKEDIN", CY), "btn-portfolio": btn("VISIT BASE", "PORTFOLIO", OR), "btn-repos": btn("ALL PAYLOADS", "REPOSITORIES", GR) };
}

/* ═══════════════════════ 4. YEAR IN CODE ═══════════════════════ */
function yearin() {
  const INK = "#fff", K = "#0d0d0d", C = { lime: "#c6ff3d", pink: "#ff4fa3", violet: "#6b2bff", orange: "#ff7a1a", blue: "#2d6bff", cream: "#fff3d6" };
  const style = `svg{fill:${INK}}text{font-family:${SANS}}
    .rot{animation:rot 18s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes rot{to{transform:rotate(360deg)}}
    .bob{animation:bob 3s ease-in-out infinite;transform-box:fill-box}@keyframes bob{50%{transform:translateY(-10px)}}
    .eq rect{animation:eq .9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:bottom}@keyframes eq{from{transform:scaleY(.3)}}`;
  const hero = svg(340, `<rect width="${W}" height="340" rx="20" fill="${C.violet}"/>
<text x="${W - 20}" y="320" text-anchor="end" font-size="170" font-weight="900" fill="none" stroke="${C.lime}" stroke-width="3" opacity=".9" letter-spacing="-8">${YEAR}</text>
<g class="rot"><path d="M720 40 l18 40 44 6 -32 30 8 44 -38 -22 -38 22 8 -44 -32 -30 44 -6z" fill="${C.pink}"/></g>
<circle class="bob" cx="560" cy="70" r="24" fill="${C.orange}"/>
<path class="bob" style="animation-delay:.6s" d="M44 306 q30 -30 60 0 t60 0 t60 0" fill="none" stroke="${C.lime}" stroke-width="10" stroke-linecap="round"/>
<text x="44" y="70" font-size="15" font-weight="800" letter-spacing="3" fill="${C.lime}">YEAR IN CODE · ${YEAR}</text>
<text x="40" y="146" font-size="64" font-weight="900" letter-spacing="-2.5">Saurabh's</text>
<text x="40" y="210" font-size="64" font-weight="900" letter-spacing="-2.5" fill="${C.lime}">year, compiled.</text>
<text x="44" y="250" font-size="17" font-weight="600">${esc(P.role)}</text>
<text x="44" y="274" font-size="14" fill="#e3d9ff">${esc(P.school)}</text>`, "", style);

  const cols = [C.lime, C.pink, C.orange, C.blue];
  let p = `<rect width="${W}" height="430" rx="20" fill="${K}"/>
<text x="36" y="58" font-size="30" font-weight="900" letter-spacing="-1">Your top builds</text><text x="36" y="82" font-size="13" fill="#9a9a9a">On repeat this year</text>`;
  PROJECTS.forEach((q, i) => {
    const y = 104 + i * 80, line = wrap(q.d, 70);
    p += `<rect x="24" y="${y}" width="832" height="70" rx="12" fill="${i === 0 ? "#1c1c1c" : "#141414"}"/>
<text x="56" y="${y + 46}" font-size="30" font-weight="900" text-anchor="middle" fill="${cols[i]}">${i + 1}</text>
<rect x="84" y="${y + 9}" width="52" height="52" rx="8" fill="${cols[i]}"/><text x="110" y="${y + 43}" text-anchor="middle" font-size="22" font-weight="900" fill="${K}">${esc(q.n.slice(0, 2).toUpperCase())}</text>
<text x="152" y="${y + 31}" font-size="18" font-weight="800">${esc(q.n)}<tspan font-size="11" font-weight="700" fill="${cols[i]}" letter-spacing="1" dx="10">${esc(q.tag)}</tspan></text>
<text x="152" y="${y + 52}" font-size="12.5" fill="#a8a8a8">${esc(line[0])}${line.length > 1 ? "…" : ""}</text>
<text x="${i === 0 ? 796 : 836}" y="${y + 42}" text-anchor="end" font-size="12" fill="#cfcfcf">${q.s.map(esc).join(" · ")}</text>
${i === 0 ? `<g class="eq">${[0, 1, 2, 3].map((k) => `<rect x="${808 + k * 9}" y="${y + 22}" width="5" height="26" rx="2" fill="${C.lime}" style="animation-delay:${k * 0.15}s"/>`).join("")}</g>` : ""}`;
  });
  const projects = svg(430, p, "", style);

  let s = `<rect width="${W}" height="520" rx="20" fill="${K}"/>`;
  const tile = (x, y, w, h, bg, fg, big, small, sub = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${bg}"/>
<text x="${x + 22}" y="${y + 34}" font-size="13" font-weight="800" fill="${fg}" letter-spacing="1">${esc(small)}</text>
<text x="${x + 20}" y="${y + h - (h > 150 ? 26 : 16)}" font-size="${h > 150 ? 92 : 44}" font-weight="900" fill="${fg}" letter-spacing="-2">${esc(big)}</text>
${sub ? `<text x="${x + w - 20}" y="${y + h - 26}" text-anchor="end" font-size="15" font-weight="800" fill="${fg}">${esc(sub)}</text>` : ""}`;
  s += tile(24, 24, 400, 200, C.lime, K, D.total, "YOU MADE", "contributions");
  s += tile(436, 24, 200, 94, C.pink, K, D.merged, "PRS MERGED");
  s += tile(648, 24, 208, 94, C.orange, K, `${D.streak.longest}d`, "LONGEST STREAK");
  s += tile(436, 130, 200, 94, C.blue, INK, orgCount, "OPEN-SOURCE ORGS");
  s += tile(648, 130, 208, 94, C.cream, K, D.commits, "COMMITS");
  s += `<rect x="24" y="236" width="832" height="262" rx="16" fill="#161616"/>
<text x="46" y="274" font-size="21" font-weight="900">Busiest month: <tspan fill="${C.lime}">${MONTHS[+topMonth[0].slice(5) - 1]}</tspan>. You code most on <tspan fill="${C.pink}">${topDay}</tspan>.</text>`;
  const mx = Math.max(1, ...months.map((m) => m[1]));
  months.forEach(([k, v], i) => {
    const bh = Math.max(4, (v / mx) * 140), x = 52 + i * 66, top = k === topMonth[0];
    s += `<rect x="${x}" y="${450 - bh}" width="44" height="${bh}" rx="8" fill="${top ? C.lime : "#3a3a3a"}"/>
<text x="${x + 22}" y="476" text-anchor="middle" font-size="12" font-weight="700" fill="${top ? C.lime : "#8a8a8a"}">${MONTHS[+k.slice(5) - 1]}</text>${v ? `<text x="${x + 22}" y="${442 - bh}" text-anchor="middle" font-size="11" fill="#bbb">${v}</text>` : ""}`;
  });
  return { hero, projects, stats: svg(520, s, "", style) };
}

const THEMES = { metro, pcb, mission, yearin };
const pick = process.argv[2] || "all", out = process.argv[3] || "assets";
for (const [name, fn] of Object.entries(THEMES)) {
  if (pick !== "all" && pick !== name) continue;
  const parts = fn();
  const dir = pick === "all" ? `${out}/${name}` : out;
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (/^card-\d+\.svg$/.test(f)) unlinkSync(`${dir}/${f}`); // drop cards of removed projects
  for (const [k, v] of Object.entries(parts)) writeFileSync(`${dir}/${k}.svg`, v);
  console.log("wrote", dir);
}

// keep the README's project links in step with profile.json
if (pick === "mission" && out === "assets" && existsSync("README.md")) {
  const md = readFileSync("README.md", "utf8");
  const block = PROJECTS.map((p, i) => `  <a href="${p.url}"><img src="./assets/card-${i + 1}.svg" alt="${esc(p.n)}" width="49%"/></a>`).join("\n");
  const next = md.replace(/(<!-- PROJECTS:START -->)[\s\S]*?(<!-- PROJECTS:END -->)/, `$1\n<p align="center">\n${block}\n</p>\n$2`);
  if (next !== md) { writeFileSync("README.md", next); console.log("README projects updated"); }
}
