// Portfolio: Insights (what's current in design portfolios), Examples (designers' portfolios to learn from)
// and website to-dos that follow the insights. A monthly scheduled task refreshes both lists in the
// tool's database (pf/insights, pf/examples); the copy built into the page is the fallback.

import { S, save, getPfDocs } from "../store.js";
import { esc, fmtDate, safeUrl, host, uid, $ } from "../util.js";
import { icon, toast } from "../ui.js";
import { PF_INSIGHTS, PF_EXAMPLES } from "../pf-data.js";
import { bus } from "../bus.js";
import { hasCity, cityName } from "../locale.js";
const near = x => { const c = cityName().toLowerCase(); return hasCity() && `${x.region || ""} ${x.location || ""}`.toLowerCase().includes(c) ? 1 : 0; };

const PER_PAGE = 10;
const EX = { q: "", type: "", region: "", level: "", focus: "", sort: "featured", page: 1 };
const LEVEL_ORDER = ["Leadership", "Staff / Principal", "Lead / Manager", "Senior", "Designer"];
const RES_TYPE = { Article: "Article", Video: "Video", Guide: "Guide", Report: "Article" };

// Whichever copy is newer: the database's (written by the monthly task) or the built-in one.
const newer = (a, b) => (a && typeof a === "object" && Array.isArray(a.items) && (a.updated || "") >= (b.updated || "") ? a : b);
export const insightsDoc = () => newer(getPfDocs().insights, PF_INSIGHTS);
export const examplesDoc = () => newer(getPfDocs().examples, PF_EXAMPLES);
const clean = s => (typeof s === "string" ? s.trim() : "");
const ext = (url, text, cls = "") => { const u = safeUrl(url); return u ? `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${text}<span class="sr-only"> (opens in a new tab)</span></a>` : ""; };
const nextRun = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 1); };
const nextRunText = () => nextRun().toLocaleDateString("en-US", { month: "long", day: "numeric" });
const P = () => S.portfolio;
function pfState() {
  const p = P();
  if (!p.site.ins || typeof p.site.ins !== "object") p.site.ins = { added: {}, dismissed: {} };
  p.site.ins.added ||= {}; p.site.ins.dismissed ||= {};
  if (!p.insRead || typeof p.insRead !== "object") p.insRead = {};
  return p;
}

// ---------- Insights ----------
export function renderInsights() {
  const doc = insightsDoc(), p = pfState();
  const items = (doc.items || []).filter(i => i && clean(i.claim));
  const topics = [...new Set(items.map(i => i.topic || "Other"))];
  const open = pendingTodos().length;
  const res = (doc.resources || []).filter(r => safeUrl(r.url));
  const read = res.filter(r => p.insRead[r.url]).length;
  return `<section class="card pf-ins-head"><div class="card-b">
      <p class="pf-sum">${esc(doc.summary || "")}</p>
      <p class="small muted pf-run">${icon("clock", "sm")}<span>Updated ${esc(fmtDate(doc.updated, { year: true }))} from ${new Set(items.flatMap(i => (i.sources || []).map(s => s.url))).size} sources · Next update ${esc(nextRunText())}</span></p>
      ${open ? `<a class="btn btn-sm" href="#portfolio-site">${icon("globe", "sm")}${open} website to-do${open > 1 ? "s" : ""} from these insights</a>` : ""}
    </div></section>
    ${topics.map(t => `<section class="pf-topic" aria-labelledby="pft-${esc(t.replace(/\W/g, ""))}"><h2 class="pf-topic-h" id="pft-${esc(t.replace(/\W/g, ""))}">${esc(t)}</h2>
      <div class="pf-ins-grid">${items.filter(i => (i.topic || "Other") === t).map(i => `<article class="card pf-ins"><div class="card-b">
        <h3>${esc(i.claim)}</h3><p>${esc(i.detail || "")}</p>
        ${i.action ? `<p class="pf-do">${icon("arrowR", "sm")}<span><b>What to do:</b> ${esc(i.action)}</span></p>` : ""}
        <div class="pf-ins-foot">${(i.affects || []).map(a => `<span class="tag">${a === "site" ? "Website" : "Case studies"}</span>`).join("")}
          ${(i.sources || []).map(s => ext(s.url, esc(s.title), "small")).filter(Boolean).join('<span class="muted small"> · </span>')}</div>
      </div></article>`).join("")}</div></section>`).join("")}
    <section class="card" aria-labelledby="pf-res-h"><div class="card-h"><h2 id="pf-res-h">${icon("book")}Worth reading <span class="sub">${read} of ${res.length} read</span></h2></div>
      <div class="card-b"><ul class="pf-res">${res.map(r => {
        const inLib = S.resources.list.some(x => x.url === r.url), isRead = !!p.insRead[r.url];
        return `<li class="${isRead ? "is-read" : ""}"><div class="pf-res-main">${ext(r.url, `<b>${esc(r.title)}</b>`)}
          <span class="muted small">${[r.source, r.type, r.minutes ? `${r.minutes} min` : ""].filter(Boolean).map(esc).join(" · ")}</span>
          ${r.why ? `<span class="small">${esc(r.why)}</span>` : ""}</div>
          <div class="pf-res-acts"><button class="btn btn-sm ${isRead ? "" : "btn-ghost"}" type="button" data-act="pf-res-read" data-url="${esc(r.url)}" aria-pressed="${isRead}">${icon("check", "sm")}${isRead ? "Read" : "Mark read"}</button>
            ${inLib ? `<span class="muted small">In your library</span>` : `<button class="btn btn-sm btn-ghost" type="button" data-act="pf-res-lib" data-url="${esc(r.url)}">${icon("plus", "sm")}Save to library</button>`}</div></li>`;
      }).join("")}</ul></div></section>`;
}

// ---------- Website to-dos from insights ----------
function pendingTodos() {
  const p = pfState(), doc = insightsDoc();
  const have = new Set([...p.site.pages, ...p.site.launch].map(i => i.text.trim().toLowerCase()));
  return (doc.siteTodos || []).filter(t => t && t.id && clean(t.text) && !p.site.ins.added[t.id] && !p.site.ins.dismissed[t.id] && !have.has(t.text.trim().toLowerCase()));
}
export function siteSuggestions() {
  const list = pendingTodos(), doc = insightsDoc();
  if (!list.length) return "";
  const claim = id => (doc.items || []).find(i => i.id === id)?.claim || "";
  return `<div class="pf-sugg" role="region" aria-labelledby="pf-sugg-h">
    <div class="pf-sugg-top"><h3 class="h-sm" id="pf-sugg-h">${icon("sparkle", "sm")}Suggested from this month's insights</h3>
      <button class="btn btn-sm" type="button" data-act="pf-todo-all">Add all ${list.length}</button></div>
    <ul class="pf-sugg-list">${list.map(t => `<li><div><span>${esc(t.text)}</span><span class="muted small">${t.list === "launch" ? "Before you launch" : "Pages"}${claim(t.ins) ? ` · Why: ${esc(claim(t.ins))}` : ""}</span></div>
      <span class="pf-sugg-acts"><button class="btn btn-sm" type="button" data-act="pf-todo-add" data-id="${esc(t.id)}">${icon("plus", "sm")}Add</button><button class="btn btn-sm btn-ghost" type="button" data-act="pf-todo-skip" data-id="${esc(t.id)}">Not for me</button></span></li>`).join("")}</ul>
    <p class="small muted" style="margin:6px 0 0"><a href="#portfolio-insights">See the insights</a> behind these.</p></div>`;
}
function addTodo(t) {
  const p = pfState(), doc = insightsDoc();
  const ins = (doc.items || []).find(i => i.id === t.ins);
  const item = { id: uid(t.list === "launch" ? "ln" : "pg"), text: t.text.slice(0, 200), why: ins ? `${ins.claim}. ${ins.detail || ""}`.slice(0, 400) : "", how: ins?.action || "", done: false, src: "insights" };
  (t.list === "launch" ? p.site.launch : p.site.pages).push(item);
  p.site.ins.added[t.id] = item.id;
  return item;
}

// ---------- Examples ----------
function exItems() {
  return (examplesDoc().items || []).filter(x => x && clean(x.name) && safeUrl(x.portfolio));
}
function filtered() {
  const q = EX.q.trim().toLowerCase();
  let list = exItems().filter(x => (!EX.type || x.type === EX.type) && (!EX.region || x.region === EX.region) && (!EX.level || x.level === EX.level) && (!EX.focus || (x.focus || []).includes(EX.focus))
    && (!q || [x.name, x.title, x.company, x.location, ...(x.focus || [])].join(" ").toLowerCase().includes(q)));
  const by = { name: (a, b) => a.name.localeCompare(b.name), company: (a, b) => a.company.localeCompare(b.company) || a.name.localeCompare(b.name),
    level: (a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || a.name.localeCompare(b.name),
    newest: (a, b) => (b.added || "").localeCompare(a.added || "") || a.name.localeCompare(b.name),
    near: (a, b) => (hasCity() ? near(b) - near(a) : (a.region || "").localeCompare(b.region || "")) || a.name.localeCompare(b.name) };
  if (by[EX.sort]) list = [...list].sort(by[EX.sort]);
  return list;
}
export function renderExamples() {
  const doc = examplesDoc(), all = exItems();
  const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  EX.page = Math.min(Math.max(1, EX.page), pages);
  const shown = list.slice((EX.page - 1) * PER_PAGE, EX.page * PER_PAGE);
  const opts = (k, vals) => vals.map(v => `<option ${EX[k] === v ? "selected" : ""}>${esc(v)}</option>`).join("");
  const uniq = f => [...new Set(all.flatMap(f))].filter(Boolean).sort();
  const reviewed = P().exSeen || {};
  const last = (doc.changes || [])[0];
  const filtersOn = EX.q || EX.type || EX.region || EX.level || EX.focus;
  return `<section class="card pf-ins-head"><div class="card-b">
      <p class="pf-sum">${all.length} designers in strong roles whose portfolios are worth studying. Use them to compare structure, case-study length and how people show impact, not to copy.</p>
      <p class="small muted pf-run">${icon("clock", "sm")}<span>${esc(doc.note || "")} Updated ${esc(fmtDate(doc.updated, { year: true }))} · Next update ${esc(nextRunText())}</span></p>
      ${last && (last.added?.length || last.removed?.length || last.updated?.length) && doc.run !== "2026-11" ? `<p class="small pf-changes">${[last.added?.length ? `${last.added.length} added` : "", last.updated?.length ? `${last.updated.length} updated` : "", last.removed?.length ? `${last.removed.length} removed` : ""].filter(Boolean).join(" · ")} in the last update.</p>` : ""}
    </div></section>
    <section class="card" aria-labelledby="pf-ex-h"><div class="card-h"><h2 id="pf-ex-h">${icon("users")}Example portfolios</h2><span class="sub" aria-live="polite">${list.length} ${list.length === 1 ? "person" : "people"}${filtersOn ? " match" : ""}</span></div>
      <div class="card-b">
        <div class="filters pf-ex-filters" role="search">
          <label class="sr-only" for="pfx-q">Search examples</label><input id="pfx-q" type="search" placeholder="Search name, company, focus" value="${esc(EX.q)}" data-change="pfx-q">
          <label class="sr-only" for="pfx-type">Company type</label><select id="pfx-type" data-change="pfx-f" data-k="type"><option value="">All companies</option>${opts("type", uniq(x => [x.type]))}</select>
          <label class="sr-only" for="pfx-level">Level</label><select id="pfx-level" data-change="pfx-f" data-k="level"><option value="">All levels</option>${opts("level", LEVEL_ORDER.filter(l => all.some(x => x.level === l)))}</select>
          <label class="sr-only" for="pfx-focus">Focus</label><select id="pfx-focus" data-change="pfx-f" data-k="focus"><option value="">All focus areas</option>${opts("focus", uniq(x => x.focus || []))}</select>
          <label class="sr-only" for="pfx-region">Region</label><select id="pfx-region" data-change="pfx-f" data-k="region"><option value="">All regions</option>${opts("region", uniq(x => [x.region]))}</select>
          <label class="sr-only" for="pfx-sort">Sort</label><select id="pfx-sort" data-change="pfx-f" data-k="sort">${[["featured", "Sort: featured"], ["name", "Sort: name A–Z"], ["company", "Sort: company"], ["level", "Sort: seniority"], ["near", hasCity() ? `Sort: ${cityName()} area first` : "Sort: by region"], ["newest", "Sort: newest added"]].map(([v, l]) => `<option value="${v}" ${EX.sort === v ? "selected" : ""}>${l}</option>`).join("")}</select>
          ${filtersOn ? `<button class="btn btn-sm btn-ghost" type="button" data-act="pfx-clear">Clear</button>` : ""}
        </div>
        ${shown.length ? `<ol class="pf-ex-list" start="${(EX.page - 1) * PER_PAGE + 1}">${shown.map(x => `<li class="pf-ex ${reviewed[x.id] ? "is-seen" : ""}">
          <div class="pf-ex-main"><div class="pf-ex-name"><b>${esc(x.name)}</b>${near(x) ? `<span class="tag info">${esc(x.region)}</span>` : ""}${reviewed[x.id] ? `<span class="tag good">${icon("check", "sm")}Reviewed</span>` : ""}</div>
            <span class="pf-ex-role">${esc(x.title)} · <b>${esc(x.company)}</b></span>
            <span class="muted small">${[x.location, x.level].filter(Boolean).map(esc).join(" · ")}</span>
            ${x.look ? `<span class="small pf-ex-look">${esc(x.look)}</span>` : ""}
            ${(x.focus || []).length ? `<span class="pf-ex-focus">${x.focus.map(f => `<button class="chip chip-btn" type="button" data-act="pfx-focus" data-v="${esc(f)}" aria-label="Show only ${esc(f)}">${esc(f)}</button>`).join("")}</span>` : ""}</div>
          <div class="pf-ex-links">${ext(x.portfolio, `${icon("globe", "sm")}Portfolio`, "btn btn-sm btn-primary")}${ext(x.linkedin, `${icon("idcard", "sm")}LinkedIn`, "btn btn-sm")}
            <button class="btn btn-sm btn-ghost" type="button" data-act="pfx-seen" data-id="${esc(x.id)}" aria-pressed="${!!reviewed[x.id]}">${reviewed[x.id] ? "Unmark" : "Mark reviewed"}</button>
            <span class="muted small">Checked ${esc(fmtDate(x.checked))}</span></div></li>`).join("")}</ol>
          <nav class="pf-pager" aria-label="Example pages">
            <button class="icon-btn boxed" type="button" data-act="pfx-page" data-p="${EX.page - 1}" ${EX.page <= 1 ? "disabled" : ""} aria-label="Previous 10">${icon("chev", "sm flip")}</button>
            <span class="pf-pages">${Array.from({ length: pages }, (_, i) => `<button class="pf-pg ${i + 1 === EX.page ? "is-on" : ""}" type="button" data-act="pfx-page" data-p="${i + 1}" ${i + 1 === EX.page ? `aria-current="page"` : ""} aria-label="Page ${i + 1}">${i + 1}</button>`).join("")}</span>
            <span class="small muted">${(EX.page - 1) * PER_PAGE + 1}–${Math.min(EX.page * PER_PAGE, list.length)} of ${list.length}</span>
            <button class="icon-btn boxed" type="button" data-act="pfx-page" data-p="${EX.page + 1}" ${EX.page >= pages ? "disabled" : ""} aria-label="Next 10">${icon("chev", "sm")}</button>
          </nav>`
        : `<div class="empty">${icon("users")}<b>No one matches</b><button class="btn btn-sm" type="button" data-act="pfx-clear">Clear filters</button></div>`}
        <p class="small muted" style="margin-top:12px">Names, roles and links come from what each designer publishes on their own site and LinkedIn. Use them to study, not to contact cold.</p>
      </div></section>`;
}

// ---------- Actions ----------
const goTop = () => document.getElementById("pf-ex-h")?.scrollIntoView({ block: "start" });
export const pfExtraActions = {
  "pf-res-read": d => { const p = pfState(); if (p.insRead[d.url]) delete p.insRead[d.url]; else p.insRead[d.url] = new Date().toISOString().slice(0, 10); save("portfolio"); bus.render(); },
  "pf-res-lib": d => {
    const r = (insightsDoc().resources || []).find(x => x.url === d.url); if (!r || S.resources.list.some(x => x.url === r.url)) return;
    S.resources.list.push({ id: uid("r"), title: r.title, type: RES_TYPE[r.type] || "Article", url: safeUrl(r.url), skills: [], week: 0, cost: "Free", units: null, status: "todo", notes: r.why || "", rating: 0, started: "", finished: "", last: "", checked: true, src: "insights" });
    save("resources"); bus.render(); toast("Saved to Courses & resources");
  },
  "pf-todo-add": d => {
    const t = pendingTodos().find(x => x.id === d.id); if (!t) return;
    const item = addTodo(t); save("portfolio"); bus.render();
    toast("Added to your website to-dos", { action: "Undo", onAction: () => { const p = pfState(); p.site.pages = p.site.pages.filter(i => i.id !== item.id); p.site.launch = p.site.launch.filter(i => i.id !== item.id); delete p.site.ins.added[t.id]; save("portfolio"); bus.render(); } });
  },
  "pf-todo-all": () => {
    const list = pendingTodos(); if (!list.length) return;
    const made = list.map(t => [t, addTodo(t)]); save("portfolio"); bus.render();
    toast(`Added ${made.length} to-dos`, { action: "Undo", onAction: () => { const p = pfState(); const ids = new Set(made.map(m => m[1].id)); p.site.pages = p.site.pages.filter(i => !ids.has(i.id)); p.site.launch = p.site.launch.filter(i => !ids.has(i.id)); made.forEach(([t]) => delete p.site.ins.added[t.id]); save("portfolio"); bus.render(); } });
  },
  "pf-todo-skip": d => { const p = pfState(); p.site.ins.dismissed[d.id] = new Date().toISOString().slice(0, 10); save("portfolio"); bus.render(); toast("Hidden", { action: "Undo", onAction: () => { delete p.site.ins.dismissed[d.id]; save("portfolio"); bus.render(); } }); },
  "pfx-page": d => { EX.page = Number(d.p) || 1; bus.render(); goTop(); setTimeout(() => document.querySelector(".pf-pg.is-on")?.focus(), 0); },
  "pfx-clear": () => { Object.assign(EX, { q: "", type: "", region: "", level: "", focus: "", page: 1 }); bus.render(); },
  "pfx-focus": d => { EX.focus = d.v; EX.page = 1; bus.render(); goTop(); },
  "pfx-seen": d => { const p = P(); p.exSeen ||= {}; if (p.exSeen[d.id]) delete p.exSeen[d.id]; else p.exSeen[d.id] = new Date().toISOString().slice(0, 10); save("portfolio"); bus.render(); }
};
export const pfExtraChanges = { "pfx-f": el => { EX[el.dataset.k] = el.value; EX.page = 1; bus.render(); setTimeout(() => document.getElementById(el.id)?.focus(), 0); } };
export const pfExtraInputs = { "pfx-q": el => { EX.q = el.value; EX.page = 1; bus.render(); setTimeout(() => { const i = $("#pfx-q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); } };
