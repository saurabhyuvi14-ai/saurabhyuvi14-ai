// Light, box-based minimal profile themes. Usage: node scripts/light.mjs <paper|sky|sage> <outDir>
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";

const D = JSON.parse(readFileSync("data.json", "utf8"));
const CFG = JSON.parse(readFileSync("profile.json", "utf8"));
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const wrap = (t, max) => { const o = [""]; for (const w of t.split(" ")) (o.at(-1) + " " + w).trim().length > max ? o.push(w) : (o[o.length - 1] = (o.at(-1) + " " + w).trim()); return o; };

const LABEL = CFG.orgLabels || {};
const ORGS = D.orgs.filter((o) => !(CFG.telemetryHideOrgs || []).includes(o.name));
const TOT = ORGS.reduce((t, o) => ({ m: t.m + o.merged, o: t.o + o.open, c: t.c + o.closed }), { m: 0, o: 0, c: 0 });
const cal = D.calendar.slice(-364);
const calMax = Math.max(1, ...cal);
const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / calMax) * 4)));
const STACK = ["TypeScript", "React", "Node.js", "Express", "MongoDB", "Python", "Kotlin", "Three.js"];

const THEMES = {
  // warm paper, charcoal ink, terracotta accent, serif headings
  paper: { box: "#fbf9f6", line: "#e8e2d9", ink: "#2b2724", dim: "#7a716a", accent: "#b4532a", soft: "#f3ece4", head: SERIF, heat: ["#efe8df", "#e9c9b5", "#d99a76", "#c4703f", "#a54b1f"] },
  // crisp white, navy ink, calm blue accent
  sky: { box: "#ffffff", line: "#e3e8ef", ink: "#14213d", dim: "#64748b", accent: "#2563eb", soft: "#eef3fb", head: SANS, heat: ["#eef2f7", "#c7d7f5", "#93b4ef", "#5b8de6", "#2563eb"] },
  // pale sage, deep green ink, green accent
  sage: { box: "#f7faf8", line: "#dde7e1", ink: "#1f3a2e", dim: "#64786d", accent: "#2f7d57", soft: "#e8f1ec", head: SANS, heat: ["#e9f0ec", "#bfdccb", "#86c0a0", "#4e9e75", "#2f7d57"] },
};

function render(t) {
  const st = `svg{fill:${t.ink}}text{font-family:${SANS}}.m{font-family:${MONO}}.h{font-family:${t.head}}`;
  const box = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>${st}</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${t.box}" stroke="${t.line}"/>
${body}
</svg>
`;
  const cap = (x, y, s) => `<text x="${x}" y="${y}" font-size="11" fill="${t.dim}" class="m" letter-spacing="2">${esc(s.toUpperCase())}</text>`;
  const chip = (x, y, s, strong = false) => { const w = s.length * 7 + 22; return [`<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${strong ? t.soft : "none"}" stroke="${strong ? "none" : t.line}"/><text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" font-size="12" fill="${strong ? t.accent : t.dim}">${esc(s)}</text>`, w]; };
  const chips = (x, y, list, maxX, strong) => { let px = x, py = y, out = ""; for (const s of list) { const [svg, w] = chip(px, py, s, strong); if (px + w > maxX) { px = x; py += 34; out += chip(px, py, s, strong)[0]; px += w + 8; } else { out += svg; px += w + 8; } } return out; };
  const o = {};

  o.intro = box(880, 198, `
${cap(36, 48, "Software engineer · Open source")}
<text x="34" y="98" font-size="44" letter-spacing="-.8"><tspan font-weight="800">Saurabh</tspan><tspan dx="10" font-family="${SERIF}" font-style="italic" fill="${t.accent}">Kumar</tspan></text>
<rect x="36" y="112" width="46" height="3" rx="1.5" fill="${t.accent}"/>
${wrap("Full-stack developer and CS undergrad at Newton School of Technology. I build production web apps and contribute to open-source projects.", 86).map((l, i) => `<text x="36" y="${144 + i * 22}" font-size="15.5" fill="${t.dim}">${esc(l)}</text>`).join("")}
<rect x="692" y="36" width="152" height="28" rx="14" fill="none" stroke="${t.line}"/><circle cx="710" cy="50" r="4" fill="#22a06b"/><text x="722" y="54.5" font-size="12" fill="${t.dim}">Open to internships</text>`);

  // about box: summary + bullets (same content as the old intro list)
  const A = (x) => `<tspan fill="${t.accent}">${esc(x)}</tspan>`, B = (x) => `<tspan font-weight="700">${esc(x)}</tspan>`;
  const bullets = [
    `${B("Building:")} Wise Laundry, a production doorstep-laundry platform · ${A("wise-laundry.vercel.app")}`,
    `${B("Wins:")} Hacktoberfest @ NST winner · CodeDay Hackathon winner (${A("FixMyArea")})`,
    `${B("Open to:")} software engineering internships`,
  ];
  o.about = box(880, 196, `${cap(36, 42, "About")}
<text x="36" y="78" font-size="16"><tspan font-weight="700">Full-stack developer</tspan> and CS undergrad at Newton School of Technology.</text>
${bullets.map((l, i) => `<circle cx="42" cy="${111 + i * 30}" r="3.5" fill="${t.accent}"/><text x="56" y="${116 + i * 30}" font-size="15" fill="${t.ink}">${l}</text>`).join("")}`);

  // link buttons: separate images so each one is clickable
  const btn = (sub, label) => box(288, 76, `<circle cx="28" cy="38" r="6" fill="${t.soft}" stroke="${t.accent}" stroke-width="1.5"/>
<text x="48" y="31" font-size="10.5" fill="${t.dim}" class="m" letter-spacing="1.8">${esc(sub.toUpperCase())}</text>
<text x="48" y="53" font-size="16" font-weight="700" letter-spacing=".5">${esc(label)}</text>
<text x="262" y="45" text-anchor="end" font-size="18" fill="${t.accent}">›</text>`);
  o["link-linkedin"] = btn("Connect", "LinkedIn");
  o["link-portfolio"] = btn("Visit", "Portfolio");
  o["link-github"] = btn("All projects", "Repositories");

  // highlights: key numbers only
  const nums = [[TOT.m, "Merged PRs"], [TOT.o, "PRs in review"], [ORGS.length, "Open-source orgs"], [D.total, "Contributions, 1 yr"]];
  o.highlights = box(880, 144, `${cap(36, 42, "Highlights")}
${nums.map(([v, l], i) => `${i ? `<line x1="${i * 220}" y1="62" x2="${i * 220}" y2="118" stroke="${t.line}"/>` : ""}
<text x="${i * 220 + 36}" y="94" font-size="30" font-weight="700" ${i === 0 ? `fill="${t.accent}"` : ""}>${v}</text>
<text x="${i * 220 + 36}" y="116" font-size="12" fill="${t.dim}">${l}</text>`).join("")}`);

  const rows = ORGS.length, oh = 128 + rows * 40 + 120;
  o.oss = box(880, oh, `
${cap(36, 46, "Open-source contributions")}
${["Merged", "Open", "Closed"].map((h, i) => `<text x="${640 + i * 100}" y="80" text-anchor="end" font-size="12" fill="${t.dim}">${h}</text>`).join("")}
${ORGS.map((g, i) => { const y = 122 + i * 40; return `<line x1="36" y1="${y - 26}" x2="844" y2="${y - 26}" stroke="${t.line}"/>
<text x="36" y="${y}" font-size="16">${esc(LABEL[g.name] || g.name)}</text>
<text x="640" y="${y}" text-anchor="end" font-size="16" font-weight="700" fill="${t.accent}">${g.merged}</text>
<text x="740" y="${y}" text-anchor="end" font-size="16">${g.open}</text><text x="840" y="${y}" text-anchor="end" font-size="16" fill="${t.dim}">${g.closed}</text>`; }).join("")}
<line x1="36" y1="${96 + rows * 40}" x2="844" y2="${96 + rows * 40}" stroke="${t.line}"/>
${cap(36, 136 + rows * 40, "Activity · last 52 weeks")}
${cal.map((n, i) => `<rect x="${36 + Math.floor(i / 7) * 15.6}" y="${150 + rows * 40 + (i % 7) * 11}" width="12" height="8" rx="2" fill="${t.heat[level(n)]}"/>`).join("")}`);

  CFG.projects.forEach((p, i) => {
    o[`project-${i + 1}`] = box(432, 178, `
${cap(26, 38, p.tag)}<text x="406" y="40" text-anchor="end" font-size="16" fill="${t.accent}">↗</text>
<text x="26" y="72" font-size="20" class="h" font-weight="${t.head === SERIF ? 400 : 700}">${esc(p.name)}</text>
${wrap(p.description, 54).slice(0, 2).map((l, j) => `<text x="26" y="${100 + j * 19}" font-size="13" fill="${t.dim}">${esc(l)}</text>`).join("")}
<text x="26" y="156" font-size="11.5" fill="${t.dim}" class="m">${p.stack.map(esc).join(" · ")}</text>`);
  });

  const groups = [["Languages", ["TypeScript", "JavaScript", "Python", "Kotlin"]], ["Frontend", ["React", "Three.js", "Tailwind CSS"]], ["Backend", ["Node.js", "Express", "MongoDB"]], ["Tools", ["Git", "GitHub Actions", "Vercel"]]];
  o.toolkit = box(880, 236, `${cap(36, 42, "Toolkit")}
${groups.map(([g, items], i) => `${i ? `<line x1="${36 + i * 204 - 12}" y1="64" x2="${36 + i * 204 - 12}" y2="206" stroke="${t.line}"/>` : ""}
<text x="${36 + i * 204}" y="76" font-size="13" font-weight="700">${g}</text>
${items.map((it, j) => { const w = it.length * 7 + 22; return `<rect x="${36 + i * 204}" y="${92 + j * 30}" width="${w}" height="24" rx="12" fill="${t.soft}"/><text x="${36 + i * 204 + w / 2}" y="${108 + j * 30}" text-anchor="middle" font-size="12" fill="${t.ink}">${esc(it)}</text>`; }).join("")}`).join("")}`);
  return o;
}

const [name, out] = [process.argv[2], process.argv[3] || "assets"];
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^project-\d+\.svg$/.test(f)) unlinkSync(`${out}/${f}`);
for (const [k, v] of Object.entries(render(THEMES[name]))) writeFileSync(`${out}/${k}.svg`, v);
if (out === "assets") {
  const block = CFG.projects.map((p, i) => `<a href="${p.url}"><img src="./assets/project-${i + 1}.svg" width="49%" alt="${esc(p.name)}"/></a>`).join("\n");
  const md = readFileSync("README.md", "utf8");
  const next = md.replace(/(<!-- PROJECTS:START -->)[\s\S]*?(<!-- PROJECTS:END -->)/, `$1\n${block}\n$2`);
  if (next !== md) writeFileSync("README.md", next);
}
console.log("wrote", name, "to", out);
