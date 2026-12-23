// Case study settings: what the project is based on, what kind of case study it is, how long it is,
// which elements it includes and how the prototype is shown. The settings decide the case study's sections.

import { esc } from "./util.js";

export const BASIS = {
  new: { label: "A new project", note: "You'll do the work now, from research to final design." },
  existing: { label: "Something I already made", note: "The work exists (a project, prototype or app) and needs a case study." }
};
export const TYPES = {
  e2e: { label: "End-to-end product design", note: "Problem to shipped or tested design", add: ["research", "flows", "decisions", "prototype", "testing"] },
  feature: { label: "One feature, in depth", note: "A small feature carried from start to finish", add: ["decisions", "flows", "iterations", "testing"] },
  redesign: { label: "Redesign", note: "Before and after an existing product", add: ["research", "decisions", "iterations", "testing"] },
  research: { label: "UX research study", note: "Findings and how they changed the product", add: ["research", "personas", "journey", "testing"] },
  ai: { label: "AI feature or AI prototype", note: "Designing with or for AI", add: ["ai", "prototype", "testing", "decisions"] },
  system: { label: "Design system", note: "Components, tokens and adoption", add: ["designsystem", "accessibility", "decisions"] },
  app: { label: "Product overview", note: "What the product is, who it's for and why", add: ["design", "prototype"] }
};
export const LENGTHS = {
  short: { label: "Short", read: "1–2 min read", words: "about 400–600 words", note: "The product, its purpose, your role, the key screens and the result." },
  standard: { label: "Standard", read: "3–5 min read", words: "about 800–1,200 words", note: "What most reviewers prefer: key decisions, a prototype and the outcome." },
  deep: { label: "Deep dive", read: "8–12 min read", words: "about 2,000+ words", note: "Full process with personas, flows and iterations. Add a table of contents." }
};
export const PROTOTYPE = { none: "No prototype", link: "Link to a prototype", embed: "Embedded, clickable prototype", video: "Short video walkthrough" };

// Every element a case study can have, in reading order. The first five keys match the original sections,
// so older case studies keep their notes.
export const ELEMENTS = [
  ["summary", "Summary", "Three lines: the product, your role, the outcome.", "core"],
  ["context", "Context and business goal", "The problem, who it's for, the business goal and the constraints.", "core"],
  ["role", "Your role and team", "What you owned (\"I\") and who you worked with.", "story"],
  ["research", "Research and evidence", "Interviews, data or tests that shaped your decisions.", "discovery"],
  ["competitive", "Competitive analysis", "How others solve it and what you took from them.", "discovery"],
  ["personas", "Personas", "Who you designed for, based on research, not guesses.", "discovery"],
  ["journey", "Journey map", "The steps people go through and where it breaks.", "discovery"],
  ["flows", "User flows", "The main paths through the product.", "design"],
  ["ia", "Information architecture", "How content and navigation are organized.", "design"],
  ["sketches", "Sketches and wireframes", "Early options, before visual design.", "design"],
  ["decisions", "Key decisions", "2–3 decisions, each with the options you rejected and why.", "design"],
  ["iterations", "Iterations", "What changed between versions, and why.", "design"],
  ["design", "Final design", "Annotated screens of the final design.", "design"],
  ["designsystem", "Design system and components", "Components, tokens and how they're used.", "design"],
  ["prototype", "Prototype", "The prototype, with a one-line tip on where to click.", "design"],
  ["testing", "Usability testing", "Who you tested with, what you found, what you changed.", "validate"],
  ["accessibility", "Accessibility", "Contrast, screen readers, touch targets and what you fixed.", "validate"],
  ["ai", "Where AI helped", "Where AI helped, and where it didn't belong.", "validate"],
  ["outcome", "Outcome", "What changed and how it was measured; if no numbers, the signals you saw and what you'd measure.", "close"],
  ["learnings", "Learnings and next steps", "What you'd do differently, and what's next.", "close"],
  ["revisited", "Revisited", "For older work: what you'd change now, labeled as a later addition.", "close"]
];
export const ELEMENT_GROUPS = { core: "Always included", story: "The story", discovery: "Discovery", design: "Design", validate: "Testing and quality", close: "Wrap-up" };
const KEYS = ELEMENTS.map(e => e[0]);
const CORE = ["summary", "context"];
const BY_LENGTH = {
  short: ["summary", "context", "role", "design", "outcome"],
  standard: ["summary", "context", "role", "research", "decisions", "design", "prototype", "outcome", "learnings"],
  deep: ["summary", "context", "role", "research", "personas", "journey", "flows", "sketches", "decisions", "iterations", "design", "prototype", "testing", "accessibility", "outcome", "learnings"]
};

export function recommended(basis, type, length) {
  const set = new Set(BY_LENGTH[length] || BY_LENGTH.standard);
  // A short case study stays short: the type adds at most two elements to it.
  const extra = (TYPES[type]?.add || []).filter(k => !set.has(k));
  (length === "short" ? extra.slice(0, 2) : extra).forEach(k => set.add(k));
  if (basis === "existing" && length !== "short") set.add("revisited");
  CORE.forEach(k => set.add(k));
  return KEYS.filter(k => set.has(k));
}
export function defaultSettings(basis = "new") {
  return { basis, type: "e2e", length: "standard", elements: recommended(basis, "e2e", "standard"), prototype: "embed", focus: "", existing: "" };
}
// Older case studies have no settings: describe what they have.
export function settingsOf(c) {
  if (c.settings) return c.settings;
  const s = defaultSettings("new");
  s.elements = KEYS.filter(k => CORE.includes(k) || c.sections.some(x => x.key === k));
  return s;
}
export function normSettings(v) {
  const d = defaultSettings(v?.basis === "existing" ? "existing" : "new");
  if (!v || typeof v !== "object") return d;
  return {
    basis: d.basis,
    type: TYPES[v.type] ? v.type : d.type,
    length: LENGTHS[v.length] ? v.length : d.length,
    elements: KEYS.filter(k => CORE.includes(k) || (Array.isArray(v.elements) && v.elements.includes(k))),
    prototype: PROTOTYPE[v.prototype] ? v.prototype : d.prototype,
    focus: typeof v.focus === "string" ? v.focus.slice(0, 160) : "",
    existing: typeof v.existing === "string" ? v.existing.slice(0, 1200) : ""
  };
}
export const hintFor = key => (ELEMENTS.find(e => e[0] === key) || [])[2] || "";
export const titleFor = key => (ELEMENTS.find(e => e[0] === key) || [])[1] || key;

// New section list for these settings. Notes are kept: a section that's no longer chosen but has notes
// stays at the end, marked, so nothing is lost.
export function buildSections(settings, old = []) {
  const keep = new Map(old.map(s => [s.key, s]));
  const out = settings.elements.map(k => keep.get(k) ? { ...keep.get(k), extra: false } : { key: k, title: titleFor(k), notes: "", done: false });
  for (const s of old) if (!settings.elements.includes(s.key) && (s.notes || "").trim()) out.push({ ...s, extra: true });
  return out;
}
export function summaryLine(s) {
  return [BASIS[s.basis].label, TYPES[s.type].label, `${LENGTHS[s.length].label} (${LENGTHS[s.length].read})`, PROTOTYPE[s.prototype]].join(" · ");
}
export function briefFor(s) {
  return `Case study settings: based on ${s.basis === "existing" ? "an existing project they already made (write about it, don't redo it)" : "a new project they'll do now"}; type: ${TYPES[s.type].label}; length: ${LENGTHS[s.length].label}, ${LENGTHS[s.length].read}, ${LENGTHS[s.length].words}; prototype: ${PROTOTYPE[s.prototype]}; sections: ${s.elements.map(titleFor).join(", ")}${s.focus ? `; roles they're targeting: ${s.focus}` : ""}${s.existing ? `; what already exists: ${s.existing}` : ""}.`;
}

// The settings form, used by Create with AI and by Case settings. p is an id prefix.
export function settingsForm(s, p = "cs", { showBasis = true } = {}) {
  const radio = (name, map, cur, cls) => Object.entries(map).map(([k, v]) => `<label class="${cls}"><input type="radio" name="${p}-${name}" value="${k}" ${cur === k ? "checked" : ""}><b>${esc(v.label)}</b>${v.read ? `<span class="muted small">${esc(v.read)} · ${esc(v.words)}</span>` : ""}<span class="small">${esc(v.note)}</span></label>`).join("");
  const rec = new Set(recommended(s.basis, s.type, s.length));
  return `<div class="cset" data-cset="${p}">
    ${showBasis ? `<fieldset class="cset-fs"><legend>What's the case study based on?</legend><div class="cset-cards two">${radio("basis", BASIS, s.basis, "cset-card")}</div>
      <div class="field cset-existing" ${s.basis === "existing" ? "" : "hidden"}><label for="${p}-ex">What already exists? <span class="muted">(optional)</span></label><textarea id="${p}-ex" rows="2" maxlength="1200" placeholder="e.g. a working prototype on GitHub Pages, Figma screens, notes from a workshop">${esc(s.existing)}</textarea></div></fieldset>` : ""}
    <fieldset class="cset-fs"><legend>Type of case study</legend><div class="cset-cards">${radio("type", TYPES, s.type, "cset-card")}</div></fieldset>
    <fieldset class="cset-fs"><legend>Length</legend><div class="cset-cards three">${radio("length", LENGTHS, s.length, "cset-card")}</div>
      <p class="hint">Recruiters usually skim a portfolio in 3–5 minutes, so Standard fits most case studies.</p></fieldset>
    <fieldset class="cset-fs"><legend>What it includes</legend>
      <div class="cset-recbar"><span class="small muted">Recommended for this type and length are marked.</span><button class="btn btn-sm btn-ghost" type="button" data-cset-rec>Use recommended</button></div>
      ${Object.entries(ELEMENT_GROUPS).map(([g, gl]) => `<div class="cset-group"><span class="cset-gl">${gl}</span><div class="chips">${ELEMENTS.filter(e => e[3] === g).map(([k, l, hint]) => `<label class="chip cset-el" title="${esc(hint)}"><input type="checkbox" value="${k}" ${s.elements.includes(k) ? "checked" : ""} ${CORE.includes(k) ? "disabled" : ""}>${esc(l)}${rec.has(k) && !CORE.includes(k) ? `<span class="cset-rec" aria-label="recommended">★</span>` : ""}</label>`).join("")}</div></div>`).join("")}
    </fieldset>
    <fieldset class="cset-fs"><legend>Prototype</legend><div class="seg-ctl cset-proto">${Object.entries(PROTOTYPE).map(([k, l]) => `<label><input type="radio" name="${p}-proto" value="${k}" ${s.prototype === k ? "checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div></fieldset>
    <div class="field"><label for="${p}-focus">Roles you'll use it for <span class="muted">(optional)</span></label><input id="${p}-focus" type="text" maxlength="160" value="${esc(s.focus)}" placeholder="e.g. Product Designer, mobile apps"></div>
  </div>`;
}
export function readSettings(root, p = "cs", base = null) {
  const q = sel => root.querySelector(sel);
  const val = name => (q(`input[name="${p}-${name}"]:checked`) || {}).value;
  return normSettings({
    basis: val("basis") || base?.basis || "new", type: val("type"), length: val("length"), prototype: val("proto"),
    elements: [...root.querySelectorAll(`[data-cset="${p}"] .cset-el input:checked`)].map(i => i.value),
    focus: (q(`#${p}-focus`) || {}).value || "", existing: (q(`#${p}-ex`) || {}).value ?? base?.existing ?? ""
  });
}
// Keep the form live: basis shows the "already exists" box, and type/length changes refresh the recommended marks.
export function wireSettings(root, p = "cs") {
  const box = root.querySelector(`[data-cset="${p}"]`); if (!box) return;
  const apply = (useRec) => {
    const s = readSettings(root, p);
    const rec = new Set(recommended(s.basis, s.type, s.length));
    box.querySelectorAll(".cset-el").forEach(l => {
      const i = l.querySelector("input"), k = i.value;
      let mark = l.querySelector(".cset-rec");
      if (rec.has(k) && !CORE.includes(k)) { if (!mark) { mark = document.createElement("span"); mark.className = "cset-rec"; mark.setAttribute("aria-label", "recommended"); mark.textContent = "★"; l.appendChild(mark); } }
      else if (mark) mark.remove();
      if (useRec && !CORE.includes(k)) i.checked = rec.has(k);
    });
    const ex = box.querySelector(".cset-existing"); if (ex) ex.hidden = s.basis !== "existing";
  };
  box.addEventListener("change", e => { if (/-(basis|type|length)$/.test(e.target.name || "")) apply(true); });
  box.querySelector("[data-cset-rec]")?.addEventListener("click", () => apply(true));
}
