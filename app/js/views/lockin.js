// Lock-in weeks: turn one or more weeks into a focus block for one subject (a case study, a skill,
// the portfolio website or anything else). Every later week, with its tasks, moves forward, so the
// dates and week numbers of the rest of the plan update and nothing is squeezed.
// Event prep tasks stay on their dates: they belong to the event, not to the plan's order.

import { S, save, saveNow } from "../store.js";
import { esc, uid, fmtDate, fmtHours, today, clamp, sum, $, $$ } from "../util.js";
import { icon, sheet, toast, confirmSheet } from "../ui.js";
import { TRACKS, TRACK_KEYS } from "../content.js";
import { aiVisible, askJson, profileLine } from "../ai.js";
import * as M from "../model.js";
import { bus } from "../bus.js";
import { inPlace } from "../locale.js";
import { roleLine } from "../roles.js";

const MAX_LEN = 4;
const lockOf = n => M.weekMeta(n)?.lock || null;
export const isLockWeek = n => !!lockOf(n);

// All lock-ins: { id, from, to, lock }
export function lockIns() {
  const out = [];
  for (const w of [...S.plan.weeks].sort((a, b) => a.n - b.n)) {
    if (!w.lock) continue;
    const last = out[out.length - 1];
    if (last && last.id === w.lock.id && last.to === w.n - 1) last.to = w.n;
    else out.push({ id: w.lock.id, from: w.n, to: w.n, lock: w.lock });
  }
  return out;
}
export const lockInById = id => lockIns().find(l => l.id === id);

// Which tasks move: everything in the shifted weeks except finished work in weeks that have started
// (it was done on those dates) and event prep (tied to the event's date).
const stays = (t, from) => (t.done && t.week === from && from <= M.currentWeek()) || (!!t.eventId && !t.lockFrom);

export function preview(from, len) {
  const moving = S.plan.tasks.filter(t => t.week >= from && !stays(t, from));
  const open = moving.filter(t => !t.done && !t.dropped);
  const events = S.plan.tasks.filter(t => t.week >= from && t.eventId && !t.done && !t.dropped).length;
  const doneStay = S.plan.tasks.filter(t => t.done && t.week === from && from <= M.currentWeek()).length;
  const oldEnd = M.weekEnd(M.weekCount()), newEnd = M.weekEnd(M.weekCount() + len);
  return { open: open.length, events, doneStay, oldEnd, newEnd, lastWeek: M.weekCount() + len };
}

// Subjects a lock-in can be about.
function subjects() {
  const cases = (S.portfolio.cases || []).filter(c => !c.archived).map(c => ({ v: "case:" + c.id, l: c.title, g: "Case studies", track: "build", skills: c.skills || [] }));
  const skills = S.skills.list.map(s => ({ v: "skill:" + s.id, l: s.name, g: "Skills", track: "learn", skills: [s.id] }));
  return [
    { v: "portfolio", l: "Portfolio (case studies and website)", g: "", track: "build", skills: [] },
    { v: "site", l: "Portfolio website", g: "", track: "build", skills: [] },
    ...cases, ...skills,
    { v: "other", l: "Something else", g: "", track: "build", skills: [] }
  ];
}
const subjectBy = v => subjects().find(s => s.v === v) || subjects()[0];
const PF_RE = /portfolio|case study|website|webflow|framer|squarespace|figma make|prototype/i;

// Unfinished tasks in later weeks that belong to the subject, so they can be brought into the lock-in.
function related(v, from, q = "") {
  const later = S.plan.tasks.filter(t => !t.done && !t.dropped && !t.eventId && t.week >= from && t.week <= M.weekCount());
  let hit;
  if (v.startsWith("case:")) { const c = S.portfolio.cases.find(x => x.id === v.slice(5)); const short = (c?.title || "").split(":")[0].trim().toLowerCase(); hit = t => t.caseId === c?.id || (short.length > 3 && t.title.toLowerCase().includes(short)); }
  else if (v.startsWith("skill:")) { const id = v.slice(6); hit = t => t.skills.includes(id); }
  else if (v === "site") hit = t => /website|domain|webflow|framer|squarespace|launch/i.test(t.title);
  else if (v === "portfolio") hit = t => t.caseId || PF_RE.test(t.title);
  else hit = () => false;
  const words = q.trim().toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const byQ = t => words.length && words.every(w => `${t.title} ${t.detail || ""}`.toLowerCase().includes(w));
  return later.filter(t => hit(t) || byQ(t)).sort((a, b) => a.week - b.week || a.order - b.order).slice(0, 60);
}

// ---------- Apply and remove ----------
export function applyLockIn({ from, len, title, goal, subject, keepApply, pull = [], add = [] }) {
  from = clamp(from, Math.max(1, M.currentWeek()), M.weekCount() + 1); len = clamp(len, 1, MAX_LEN);
  const sub = subjectBy(subject), id = uid("lk"), cur = M.currentWeek();
  const base = M.weekMeta(from) || M.weekMeta(from - 1) || {};
  // 1. Later weeks and their tasks move forward.
  for (const w of S.plan.weeks) if (w.n >= from) w.n += len;
  for (const t of S.plan.tasks) {
    if (t.week >= from && !stays(t, from)) { t.week += len; if (t.origWeek >= from) t.origWeek += len; }
    if (t.carriedFrom >= from && t.week >= from + len) t.carriedFrom += len;
  }
  for (const r of S.resources.list) if (r.week >= from) r.week += len;
  if (S.plan.hired >= from) S.plan.hired += len;
  // 2. The lock-in weeks.
  const focus = sub.track, total = M.plannedTotal(from + len) || 35;
  const applyH = keepApply ? (base.split?.apply ?? S.settings.hours.apply ?? 9) : 0;
  const split = Object.fromEntries(TRACK_KEYS.map(k => [k, 0]));
  split[focus] = Math.max(0, total - applyH); split.apply += applyH;
  for (let i = 0; i < len; i++) {
    S.plan.weeks.push({
      n: from + i, phase: base.phase || 0, theme: len > 1 ? `${title} (${i + 1} of ${len})` : title, goal, deliv: "",
      skills: [...sub.skills], study: [], split: { ...split },
      goals: keepApply ? (base.goals ? { ...base.goals } : null) : { apps: 0, chats: 0, events: 0, refs: 0 }, notes: "",
      lock: { id, subject: sub.v, label: sub.l, keepApply: !!keepApply, created: today(), part: i + 1, of: len }
    });
  }
  S.plan.weeks.sort((a, b) => a.n - b.n);
  // 3. Tasks brought forward, and new ones, go into the lock-in (spread across its weeks by hours).
  const lockWeeks = Array.from({ length: len }, (_, i) => from + i), load = Object.fromEntries(lockWeeks.map(n => [n, 0]));
  const pick = h => { const n = lockWeeks.reduce((a, b) => (load[b] < load[a] ? b : a)); load[n] += h; return n; };
  let order = 0;
  for (const tid of pull) {
    const t = S.plan.tasks.find(x => x.id === tid); if (!t || t.done) continue;
    t.lockFrom = t.week; t.lockId = id; t.week = pick(t.hours || 1); t.carryPending = false; t.order = order++;
  }
  for (const a of add) {
    const hours = clamp(+a.hours || 2, 0.25, 40);
    S.plan.tasks.push({ id: uid("t"), week: pick(hours), origWeek: from, track: a.track || focus, title: a.title.slice(0, 200), detail: (a.detail || "").slice(0, 600), hours, res: [], skills: [...sub.skills], done: false, doneAt: "", dropped: false, carriedFrom: 0, carryPending: false, order: order++, lockId: id, caseId: sub.v.startsWith("case:") ? sub.v.slice(5) : undefined });
  }
  // 4. Today keeps only what still belongs to this week.
  if (from <= cur) S.today.ids = S.today.ids.filter(tid => { const t = M.taskById(tid); return t && (t.done || t.week === cur); });
  saveNow("plan"); save("resources"); save("today");
  return id;
}

export function removeLockIn(id) {
  const L = lockInById(id); if (!L) return 0;
  const len = L.to - L.from + 1, from = L.from, cur = M.currentWeek();
  let back = 0;
  for (const t of S.plan.tasks) {
    if (t.lockId === id && t.lockFrom) {            // brought forward: back to its own week (unless finished)
      if (!t.done) { t.week = t.lockFrom - len; back++; }
      else t.week = from;
      if (t.origWeek > L.to) t.origWeek -= len;
      delete t.lockFrom; delete t.lockId; continue;
    }
    if (t.eventId) continue;                          // event prep keeps its dates
    if (t.week >= from && t.week <= L.to) { t.week = from; continue; }   // added for the lock-in, or finished there
    if (t.week > L.to && !(t.eventId)) { t.week -= len; if (t.origWeek > L.to) t.origWeek -= len; }
    if (t.carriedFrom > L.to) t.carriedFrom -= len;
  }
  S.plan.weeks = S.plan.weeks.filter(w => w.lock?.id !== id);
  for (const w of S.plan.weeks) if (w.n > L.to) w.n -= len;
  for (const r of S.resources.list) if (r.week > L.to) r.week -= len;
  if (S.plan.hired > L.to) S.plan.hired -= len;
  for (const t of S.plan.tasks) if (t.lockId === id) delete t.lockId;
  if (from <= cur) S.today.ids = S.today.ids.filter(tid => { const t = M.taskById(tid); return t && (t.done || t.week === M.currentWeek()); });
  saveNow("plan"); save("resources"); save("today");
  return back;
}

// ---------- The setup sheet ----------
export function openLockInSheet({ from: startAt } = {}) {
  const cur = M.currentWeek(), last = M.weekCount();
  let first = cur; while (first <= last && isLockWeek(first)) first++;
  const st = { from: clamp(startAt || first, cur, last + 1), len: 1, subject: "portfolio", title: "", goal: "", keepApply: false, pull: new Set(), add: [], q: "", ai: null, aiBusy: null, aiErr: "", titleTouched: false, goalTouched: false };
  const range = () => `${fmtDate(M.weekStart(st.from))} – ${fmtDate(M.weekEnd(st.from + st.len - 1), { year: true })}`;
  const autoTitle = () => { const s = subjectBy(st.subject); return s.v === "other" ? "Lock-in week" : s.v === "portfolio" ? "Portfolio lock-in" : `Lock-in: ${s.l.split(":")[0]}`; };
  const weekOpts = () => Array.from({ length: last - cur + 2 }, (_, i) => cur + i).map(n => `<option value="${n}" ${n === st.from ? "selected" : ""}>${n === cur ? "This week" : n === cur + 1 ? "Next week" : `Week ${n}`} · ${fmtDate(M.weekStart(n))}${n > last ? " (after the plan)" : M.weekMeta(n)?.lock ? " · already a lock-in" : ""}</option>`).join("");
  const subjOpts = () => { let g = null, out = ""; for (const s of subjects()) { if (s.g !== g) { if (g) out += "</optgroup>"; g = s.g; if (g) out += `<optgroup label="${esc(g)}">`; } out += `<option value="${esc(s.v)}" ${s.v === st.subject ? "selected" : ""}>${esc(s.l)}</option>`; } return out + (g ? "</optgroup>" : ""); };

  const summary = () => {
    const p = preview(st.from, st.len), started = st.from <= cur;
    return `<div class="lk-sum" role="status">
      <p><b>${st.len > 1 ? `Weeks ${st.from}–${st.from + st.len - 1}` : `Week ${st.from}`} (${esc(range())})</b> become${st.len > 1 ? "" : "s"} "${esc(st.title || autoTitle())}".</p>
      <ul>
        ${st.from <= last ? `<li>Weeks ${st.from}–${last} move to Weeks ${st.from + st.len}–${p.lastWeek}, with their ${p.open} unfinished task${p.open === 1 ? "" : "s"}. Each keeps its order.</li>` : ""}
        <li>The plan now ends ${esc(fmtDate(p.newEnd, { year: true }))} instead of ${esc(fmtDate(p.oldEnd, { year: true }))}.</li>
        ${started && p.doneStay ? `<li>The ${p.doneStay} task${p.doneStay === 1 ? "" : "s"} you've already finished this week stay${p.doneStay === 1 ? "s" : ""} in this week.</li>` : ""}
        ${p.events ? `<li>${p.events} event prep task${p.events === 1 ? "" : "s"} stay${p.events === 1 ? "s" : ""} on ${p.events === 1 ? "its" : "their"} dates.</li>` : ""}
        <li>${st.keepApply ? "Applications and networking goals stay as planned." : "Application and networking goals are paused for the lock-in."}</li>
      </ul></div>`;
  };
  const relList = () => {
    const list = related(st.subject, st.from, st.q);
    if (!list.length) return `<p class="muted small">${st.q ? "No later tasks match." : "No later tasks belong to this subject. Search for others, or add your own below."}</p>`;
    return `<div class="lk-rel">${list.map(t => `<label class="check-inline"><input type="checkbox" value="${esc(t.id)}" data-lk-pull ${st.pull.has(t.id) ? "checked" : ""}><span>${esc(t.title)} <span class="muted small">· Week ${t.week} · ${fmtHours(t.hours)}</span></span></label>`).join("")}</div>`;
  };
  const addList = () => st.add.length ? `<ul class="lk-add">${st.add.map((a, i) => `<li><span><b>${esc(a.title)}</b> <span class="muted small">· ${fmtHours(a.hours)} · ${esc(TRACKS[a.track]?.name || "Build")}</span>${a.detail ? `<span class="small muted">${esc(a.detail)}</span>` : ""}</span><button class="icon-btn sm" type="button" data-lk-rm="${i}" aria-label="Remove ${esc(a.title)}">${icon("x", "sm")}</button></li>`).join("")}</ul>` : "";
  const hoursLine = () => {
    const pulled = sum(S.plan.tasks.filter(t => st.pull.has(t.id)), t => t.hours), added = sum(st.add, a => a.hours);
    const cap = (M.plannedTotal(Math.min(st.from, last)) || 35) * st.len;
    return `${fmtHours(pulled + added)} planned of about ${fmtHours(cap)}`;
  };

  const body = () => `<div class="form lk-form">
    <div class="row2">
      <div class="field"><label for="lk-from">Starts</label><select id="lk-from" data-lk="from">${weekOpts()}</select></div>
      <div class="field"><label for="lk-len">How long</label><select id="lk-len" data-lk="len">${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === st.len ? "selected" : ""}>${n} week${n > 1 ? "s" : ""}</option>`).join("")}</select></div>
    </div>
    <p class="hint" data-lk-range>${esc(range())}</p>
    <div class="field"><label for="lk-sub">Focus on</label><select id="lk-sub" data-lk="subject">${subjOpts()}</select></div>
    <div class="field"><label for="lk-title">Name</label><input id="lk-title" type="text" maxlength="90" data-lk="title" value="${esc(st.title || autoTitle())}"></div>
    <div class="field"><label for="lk-goal">Goal <span class="muted">(optional)</span></label><textarea id="lk-goal" rows="2" maxlength="400" data-lk="goal" placeholder="e.g. Done by Sunday: the transit case study live on my site, with the prototype embedded.">${esc(st.goal)}</textarea></div>
    <label class="check-inline"><input type="checkbox" data-lk="keepApply" ${st.keepApply ? "checked" : ""}>Keep applying during the lock-in <span class="muted small">(keeps the Apply hours and application goals)</span></label>

    <h3 class="h-sm lk-h">Bring tasks forward <span class="muted small">from later weeks</span></h3>
    <div class="field"><label class="sr-only" for="lk-q">Search later tasks</label><input id="lk-q" type="search" data-lk="q" value="${esc(st.q)}" placeholder="Search later tasks"></div>
    <div data-lk-rellist>${relList()}</div>

    <h3 class="h-sm lk-h">Add tasks for the lock-in</h3>
    <div data-lk-addlist>${addList()}</div>
    <div class="lk-new"><label class="sr-only" for="lk-nt">New task</label><input id="lk-nt" type="text" maxlength="200" placeholder="New task, e.g. Write the research section">
      <label class="sr-only" for="lk-nh">Hours</label><input id="lk-nh" type="number" min="0.25" max="40" step="0.25" value="2" inputmode="decimal" aria-label="Hours">
      <button class="btn btn-sm" type="button" data-lk-addone>${icon("plus", "sm")}Add</button></div>
    ${aiVisible() ? `<div class="lk-ai"><button class="btn btn-sm" type="button" data-lk-ai>${icon("sparkle", "sm")}Suggest tasks with AI</button><span class="muted small">Plans the lock-in from your case study, website and plan.</span></div><div data-lk-aibox></div>` : ""}
    <p class="small muted" data-lk-hours>${hoursLine()}</p>
    <div data-lk-sum>${summary()}</div>
  </div>`;

  sheet({
    title: "Set a lock-in week", sub: "Give a week (or a few) to one focus. The rest of your plan moves forward, so nothing gets squeezed.", wide: true,
    body: body(),
    foot: `<button class="btn btn-ghost" type="button" data-close>Cancel</button><button class="btn btn-primary" type="button" data-lk-ok>${icon("lock", "sm")}<span data-lk-oklabel>Lock in</span></button>`,
    onMount: (el, api) => {
      const refresh = (parts = ["sum", "hours"]) => {
        if (parts.includes("rel")) $("[data-lk-rellist]", el).innerHTML = relList();
        if (parts.includes("add")) $("[data-lk-addlist]", el).innerHTML = addList();
        $("[data-lk-sum]", el).innerHTML = summary();
        $("[data-lk-hours]", el).textContent = hoursLine();
        $("[data-lk-range]", el).textContent = range();
        $("[data-lk-oklabel]", el).textContent = st.from === cur ? "Lock in this week" : st.len > 1 ? `Lock in Weeks ${st.from}–${st.from + st.len - 1}` : `Lock in Week ${st.from}`;
      };
      refresh();
      el.addEventListener("change", e => {
        const k = e.target.dataset.lk;
        if (k === "from") { st.from = +e.target.value; st.pull.clear(); refresh(["rel"]); }
        else if (k === "len") { st.len = +e.target.value; refresh(); }
        else if (k === "subject") {
          st.subject = e.target.value; st.pull.clear(); st.ai = null;
          if (!st.titleTouched) $("#lk-title", el).value = autoTitle();
          $("[data-lk-aibox]", el) && ($("[data-lk-aibox]", el).innerHTML = "");
          refresh(["rel"]);
        }
        else if (k === "keepApply") { st.keepApply = e.target.checked; refresh(); }
        else if (e.target.matches("[data-lk-pull]")) { e.target.checked ? st.pull.add(e.target.value) : st.pull.delete(e.target.value); refresh(); }
        else if (e.target.matches("[data-lk-aipick]")) {
          const a = st.ai?.[+e.target.value]; if (!a) return;
          if (e.target.checked) st.add.push(a); else st.add = st.add.filter(x => x !== a);
          refresh(["add"]);
        }
      });
      el.addEventListener("input", e => {
        const k = e.target.dataset.lk;
        if (k === "title") { st.title = e.target.value; st.titleTouched = true; refresh(); }
        if (k === "goal") st.goal = e.target.value;
        if (k === "q") { st.q = e.target.value; $("[data-lk-rellist]", el).innerHTML = relList(); }
      });
      const addOne = () => {
        const t = $("#lk-nt", el), h = $("#lk-nh", el);
        if (!t.value.trim()) { t.focus(); return; }
        st.add.push({ title: t.value.trim(), hours: clamp(parseFloat(h.value) || 2, 0.25, 40), track: subjectBy(st.subject).track });
        t.value = ""; refresh(["add"]); t.focus();
      };
      $("#lk-nt", el).addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addOne(); } });
      el.addEventListener("click", async e => {
        if (e.target.closest("[data-lk-addone]")) addOne();
        const rm = e.target.closest("[data-lk-rm]");
        if (rm) { st.add.splice(+rm.dataset.lkRm, 1); refresh(["add"]); if (st.ai) $("[data-lk-aibox]", el).innerHTML = aiBox(); }
        if (e.target.closest("[data-lk-ai]")) runAi();
        if (e.target.closest("[data-lk-aistop]")) { st.aiBusy?.abort(); st.aiBusy = null; $("[data-lk-aibox]", el).innerHTML = ""; }
        if (e.target.closest("[data-lk-ok]")) confirm();
      });
      const aiBox = () => st.aiBusy ? `<div class="ai-wait" role="status"><div class="spinner" aria-hidden="true"></div><p>Planning the lock-in…</p><button class="btn btn-sm" type="button" data-lk-aistop>Stop</button></div>`
        : st.aiErr ? `<p class="error" role="alert">${esc(st.aiErr)}</p>`
        : st.ai ? `<div class="lk-aires"><p class="small muted">Tick the ones to add. Hours are estimates; change them in the plan after.</p>${st.ai.map((a, i) => `<label class="check-inline"><input type="checkbox" value="${i}" data-lk-aipick ${st.add.includes(a) ? "checked" : ""}><span><b>${esc(a.title)}</b> <span class="muted small">· ${fmtHours(a.hours)}</span>${a.detail ? `<br><span class="small muted">${esc(a.detail)}</span>` : ""}</span></label>`).join("")}</div>` : "";
      const runAi = async () => {
        if (st.aiBusy) return;
        const sub = subjectBy(st.subject), ctl = new AbortController(); st.aiBusy = ctl; st.aiErr = "";
        $("[data-lk-aibox]", el).innerHTML = aiBox();
        const c = sub.v.startsWith("case:") ? S.portfolio.cases.find(x => x.id === sub.v.slice(5)) : null;
        const cases = c ? [c] : sub.v === "portfolio" ? (S.portfolio.cases || []).filter(x => !x.archived) : [];
        const caseTxt = cases.map(x => `- "${x.title}" (status: ${x.status}; ${(x.sections || []).filter(s => (s.notes || "").trim()).length} of ${(x.sections || []).length} sections have notes${x.links?.url ? "; it has a link" : "; no link yet"})${(x.plan?.tasks || []).filter(t => !t.done).slice(0, 8).map(t => `\n    open step: ${t.title} (${t.hours}h)`).join("")}`).join("\n");
        const site = S.portfolio.site || {};
        const hours = (M.plannedTotal(Math.min(st.from, last)) || 35) * st.len - (st.keepApply ? 9 * st.len : 0);
        const prompt = `${(S.settings.profile.name || "").trim() || "The person"}, ${roleLine()}${inPlace()}, is taking a lock-in: ${st.len} week${st.len > 1 ? "s" : ""} (${range()}) focused only on: ${sub.l}. ${st.goal ? `Their goal: ${st.goal}` : ""}
About ${Math.round(hours)} hours in all. ${st.keepApply ? "They keep applying (separately)." : "No applying this time."}
${profileLine()}
${caseTxt ? `Their case studies:\n${caseTxt}` : ""}
${sub.v === "portfolio" || sub.v === "site" ? `Their portfolio website: platform ${site.platform || "not chosen"}, status ${site.status || "not started"}${site.url ? ", has an address" : ""}.` : ""}
Tasks they're already bringing in: ${S.plan.tasks.filter(t => st.pull.has(t.id)).map(t => `${t.title} (${t.hours}h)`).join("; ") || "none"}.
Rules: case studies are new projects of their own, never work from past jobs. Concrete, finishable tasks of 1–6 hours, in a sensible order, that add up to roughly the hours left after the tasks they're bringing in. No courses they'd have to buy.
Reply with only JSON: {"tasks":[{"title":"","hours":0,"detail":"one short line on what done looks like"}]}`;
        try {
          const r = await askJson(prompt, { signal: ctl.signal });
          if (st.aiBusy !== ctl) return;
          st.ai = (Array.isArray(r?.tasks) ? r.tasks : []).map(t => ({ title: String(t?.title || "").trim().slice(0, 200), hours: clamp(+t?.hours || 2, 0.25, 12), detail: String(t?.detail || "").trim().slice(0, 300), track: sub.track })).filter(t => t.title).slice(0, 16);
          if (!st.ai.length) st.aiErr = "Nothing came back. Try again.";
        } catch (e) { if (!ctl.signal.aborted) st.aiErr = e.message || "Couldn't plan it. Try again."; }
        if (st.aiBusy === ctl) st.aiBusy = null;
        $("[data-lk-aibox]", el).innerHTML = aiBox();
      };
      const confirm = () => {
        const overlap = Array.from({ length: st.len }, (_, i) => st.from + i).some(n => n <= last && n !== st.from && isLockWeek(n));
        if (overlap) { toast("That range runs into another lock-in. Pick fewer weeks or another start."); return; }
        const title = (st.title || autoTitle()).trim();
        const id = applyLockIn({ from: st.from, len: st.len, title, goal: st.goal.trim(), subject: st.subject, keepApply: st.keepApply, pull: [...st.pull], add: st.add });
        api.close(); bus.render();
        toast(`${st.from === cur ? "This week is" : st.len > 1 ? `Weeks ${st.from}–${st.from + st.len - 1} are` : `Week ${st.from} is`} locked in. The rest of the plan moved ${st.len} week${st.len > 1 ? "s" : ""} later.`, { action: "Undo", ms: 9000, onAction: () => { removeLockIn(id); bus.render(); toast("Lock-in undone"); } });
      };
    }
  });
}

export function confirmRemove(id) {
  const L = lockInById(id); if (!L) return;
  const len = L.to - L.from + 1, cur = M.currentWeek();
  if (L.to < cur) { toast("That lock-in is already over."); return; }
  const own = S.plan.tasks.filter(t => t.lockId === id && !t.lockFrom && !t.done).length, pulled = S.plan.tasks.filter(t => t.lockId === id && t.lockFrom && !t.done).length;
  confirmSheet({
    title: `Remove the lock-in "${L.lock.label ? L.lock.label : ""}"?`.replace(` ""`, ""),
    message: `${len > 1 ? `Weeks ${L.from}–${L.to}` : `Week ${L.from}`} go${len > 1 ? "" : "es"} back to your plan and every later week moves ${len} week${len > 1 ? "s" : ""} earlier.${pulled ? ` ${pulled} task${pulled > 1 ? "s" : ""} you brought forward go${pulled > 1 ? "" : "es"} back to ${pulled > 1 ? "their" : "its"} own week.` : ""}${own ? ` ${own} task${own > 1 ? "s" : ""} you added for it stay${own > 1 ? "" : "s"} in Week ${L.from}.` : ""}`,
    confirm: "Remove lock-in", danger: true,
    onConfirm: () => { removeLockIn(id); bus.render(); toast("Lock-in removed. The plan moved back."); }
  });
}

// Small pieces other views show.
export function lockTag(n) {
  const l = lockOf(n); if (!l) return "";
  return `<span class="tag lock-tag">${icon("lock", "sm")}Lock-in${l.of > 1 ? ` ${l.part} of ${l.of}` : ""}</span>`;
}
export function lockBanner(n) {
  const l = lockOf(n); if (!l) return "";
  const L = lockInById(l.id), cur = M.currentWeek();
  const link = l.subject.startsWith("case:") ? `#case-${l.subject.slice(5)}` : l.subject.startsWith("skill:") ? `#skill-${l.subject.slice(6)}` : l.subject === "site" ? "#portfolio-site" : l.subject === "portfolio" ? "#portfolio" : "";
  return `<div class="banner lock-banner">${icon("lock", "sm")}<span><b>Lock-in${l.of > 1 ? ` (week ${l.part} of ${l.of})` : ""}:</b> ${esc(l.label)}.${l.keepApply ? " Applications continue as planned." : " Applications and networking goals are paused."} The rest of the plan moved forward to make room.
    ${link ? ` <a href="${link}">Open ${l.subject.startsWith("skill:") ? "the skill" : l.subject.startsWith("case:") ? "the case study" : "Portfolio"}</a>` : ""}</span>
    ${L && L.to >= cur ? `<button class="btn btn-sm btn-ghost" type="button" data-act="lock-remove" data-id="${esc(l.id)}">Remove lock-in</button>` : ""}</div>`;
}
