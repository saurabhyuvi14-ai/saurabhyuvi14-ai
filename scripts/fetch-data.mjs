// Collects live GitHub stats into data.json for the profile cards. Node 20+, no deps.
import { writeFileSync } from "node:fs";

const USER = process.env.GH_USER || "saurabhyuvi14-ai";
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error("GITHUB_TOKEN is required");

async function gql(query, variables = {}) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

const base = await gql(
  `query($login:String!){ user(login:$login){ name createdAt
     repositories(ownerAffiliations:OWNER, isFork:false, first:100){ totalCount nodes{ stargazerCount
       languages(first:10, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name color } } } } }
     contributionsCollection{ contributionCalendar{ totalContributions
       weeks{ contributionDays{ date contributionCount } } } } } }`,
  { login: USER }
);
const u = base.user;

let commits = 0, prs = 0, total = 0;
const created = new Date(u.createdAt);
for (let y = created.getUTCFullYear(); y <= new Date().getUTCFullYear(); y++) {
  const from = new Date(Math.max(Date.UTC(y, 0, 1), created.getTime())).toISOString();
  const to = new Date(Math.min(Date.UTC(y + 1, 0, 1) - 1, Date.now())).toISOString();
  const d = await gql(
    `query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
       contributionsCollection(from:$from,to:$to){ totalCommitContributions totalPullRequestContributions
         contributionCalendar{ totalContributions } } } }`,
    { login: USER, from, to }
  );
  const c = d.user.contributionsCollection;
  commits += c.totalCommitContributions;
  prs += c.totalPullRequestContributions;
  total += c.contributionCalendar.totalContributions;
}

const orgs = {};
let merged = 0, cursor = null;
do {
  const d = await gql(
    `query($q:String!,$after:String){ search(query:$q,type:ISSUE,first:100,after:$after){
       pageInfo{ hasNextPage endCursor }
       nodes{ ... on PullRequest { state merged repository{ owner{ login } } } } } }`,
    { q: `author:${USER} is:pr`, after: cursor }
  );
  for (const pr of d.search.nodes) {
    if (!pr.repository) continue;
    if (pr.merged) merged++;
    const owner = pr.repository.owner.login;
    if (owner === USER) continue;
    const o = (orgs[owner] ||= { merged: 0, open: 0, closed: 0 });
    if (pr.merged) o.merged++;
    else if (pr.state === "OPEN") o.open++;
    else o.closed++;
  }
  cursor = d.search.pageInfo.hasNextPage ? d.search.pageInfo.endCursor : null;
} while (cursor);

const langs = {};
for (const r of u.repositories.nodes)
  for (const e of r.languages.edges)
    (langs[e.node.name] ||= { size: 0, color: e.node.color }).size += e.size;
const langTotal = Object.values(langs).reduce((s, l) => s + l.size, 0) || 1;

// current + longest streak from the last-year calendar
const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
let longest = 0, run = 0;
for (const d of days) { run = d.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }
let current = 0;
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount) current++;
  else if (i === days.length - 1) continue; // today may be empty yet
  else break;
}

const data = {
  user: USER,
  name: u.name || USER,
  total, commits, prs, merged,
  upstreamMerged: Object.values(orgs).reduce((s, o) => s + o.merged, 0),
  repos: u.repositories.totalCount,
  stars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
  streak: { current, longest },
  orgs: Object.entries(orgs)
    .map(([name, o]) => ({ name, ...o }))
    .sort((a, b) => b.merged - a.merged || b.open - a.open),
  languages: Object.entries(langs)
    .map(([name, l]) => ({ name, color: l.color || "#888", pct: +((l.size / langTotal) * 100).toFixed(1) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 6),
  calendar: days.map((d) => d.contributionCount),
  dates: days.map((d) => d.date),
  upstream: Object.values(orgs).reduce((a, o) => ({ merged: a.merged + o.merged, open: a.open + o.open, total: a.total + o.merged + o.open + o.closed }), { merged: 0, open: 0, total: 0 }),
  createdAt: u.createdAt,
  updated: new Date().toISOString().slice(0, 10),
};
writeFileSync("data.json", JSON.stringify(data, null, 2));
console.log({ ...data, calendar: `${data.calendar.length} days` });
