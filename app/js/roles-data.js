// Target roles, career stages and aims (Settings → About you), and the content that only some roles use.
// A role lists the skills it needs and each one's target level (1–5). Skills a role doesn't list are
// left out of its skills page, and plan tasks that only build those skills are left out of its plan.

const UX17 = { research: 4, testing: 4, "ai-ux": 3, "ai-proto": 4, figma: 5, product: 4, story: 4, interview: 4, systems: 4, a11y: 4, motion: 3, "ux-writing": 3, frontend: 3, visual: 5, behavior: 3, states: 4, conversation: 3 };

export const ROLES = [
  { id: "product", group: "Product and UX", label: "Product Designer", search: "product designer", titles: "Product Designer, UX Designer, Interaction Designer", targets: UX17 },
  { id: "ux", group: "Product and UX", label: "UX Designer", search: "UX designer", titles: "UX Designer, Product Designer, Interaction Designer",
    targets: { ...UX17, product: 3, "ai-proto": 3, visual: 4 } },
  { id: "ui", group: "Product and UX", label: "UI / Visual Product Designer", search: "UI designer", titles: "UI Designer, Visual Designer, Product Designer",
    targets: { figma: 5, visual: 5, systems: 5, typography: 4, motion: 4, a11y: 4, states: 3, frontend: 3, "ai-proto": 3, story: 4, interview: 4, "ux-writing": 2, research: 2, testing: 2, product: 2, behavior: 2, "ai-ux": 2 } },
  { id: "research", group: "Product and UX", label: "UX Researcher", search: "UX researcher", titles: "UX Researcher, User Researcher, Design Researcher",
    targets: { research: 5, testing: 5, behavior: 4, product: 4, story: 4, interview: 4, "ai-ux": 3, a11y: 3, "ux-writing": 3, figma: 3, conversation: 2, states: 2, "ai-proto": 2, visual: 2 } },
  { id: "content", group: "Product and UX", label: "Content Designer / UX Writer", search: "content designer", titles: "Content Designer, UX Writer, Content Strategist",
    targets: { "ux-writing": 5, conversation: 4, research: 4, testing: 3, a11y: 4, product: 3, story: 4, interview: 4, "ai-ux": 3, figma: 3, systems: 3, behavior: 3, states: 3, visual: 2, "ai-proto": 2 } },
  { id: "uxeng", group: "Product and UX", label: "UX Engineer / Design Technologist", search: "UX engineer", titles: "UX Engineer, Design Technologist, Front-end Designer",
    targets: { frontend: 5, "ai-proto": 5, systems: 5, a11y: 4, figma: 4, states: 4, motion: 3, visual: 3, product: 3, interview: 4, story: 3, "ai-ux": 3, research: 2, testing: 2, "ux-writing": 2, behavior: 2 } },
  { id: "graphic", group: "Visual design", label: "Graphic Designer", search: "graphic designer", titles: "Graphic Designer, Visual Designer, Junior Designer",
    targets: { visual: 5, typography: 5, production: 4, brand: 4, figma: 3, motion: 3, story: 4, interview: 3, a11y: 3, "ux-writing": 2 } },
  { id: "brand", group: "Visual design", label: "Brand / Identity Designer", search: "brand designer", titles: "Brand Designer, Identity Designer, Visual Designer",
    targets: { brand: 5, typography: 5, visual: 5, production: 3, motion: 3, systems: 3, story: 4, interview: 3, figma: 3, behavior: 2, "ux-writing": 2 } },
  { id: "motion", group: "Visual design", label: "Motion Designer", search: "motion designer", titles: "Motion Designer, Motion Graphics Designer, Animator",
    targets: { motion: 5, visual: 4, typography: 4, brand: 3, production: 3, story: 4, interview: 3, figma: 3, frontend: 2 } }
];
export const ROLE_GROUPS = ["Product and UX", "Visual design"];

export const STAGES = [
  ["", "Prefer not to say"],
  ["student", "Student or new graduate"],
  ["switcher", "Switching into design"],
  ["junior", "Junior (0–2 years)"],
  ["mid", "Mid-level (3–5 years)"],
  ["senior", "Senior (6+ years)"]
];

export const AIMS = [
  ["first", "Land my first design job"],
  ["switch", "Switch into design from another field"],
  ["next", "Move up to my next role"],
  ["specialty", "Change my design specialty"],
  ["freelance", "Find freelance or contract clients"],
  ["learn", "Keep learning (not applying yet)"]
];

// Skills only visual-design roles use. They sit beside the 17 in content.js.
export const VISUAL_SKILLS = [
  { id: "typography", name: "Typography and layout", now: 0, target: 4, why: "Type and grids carry most graphic and brand work; reviewers notice weak hierarchy first." },
  { id: "brand", name: "Brand identity systems", now: 0, target: 3, why: "Brand roles ask for identity systems: logo, type, color, voice and guidelines that others can use." },
  { id: "production", name: "Print and digital production", now: 0, target: 3, why: "Files have to survive the printer and every screen size: bleed, color modes, export specs." }
];

const L = (l, u) => ({ l, u });
export const VISUAL_DETAILS = {
  typography: {
    proof: "A poster series and an editorial spread with a clear grid and type hierarchy",
    projects: [
      { t: "Type specimen", steps: ["Pick one typeface family", "Show its weights, sizes and a short paragraph", "Pair it with a second face", "Explain the pairing in two lines"] },
      { t: "Editorial spread", steps: ["Pick an article", "Set up a 12-column grid", "Lay out a two-page spread with headline, deck, body and captions", "Export a PDF and a mockup"] }
    ],
    practice: ["Reset one poster you like on your own grid", "Fix the hierarchy of a busy flyer", "Set one paragraph three ways and compare"],
    interview: [
      { q: "How do you choose a typeface for a project?", tip: "Purpose, reading size, family range, licensing." },
      { q: "Walk me through the grid on this piece.", tip: "Columns, margins, baseline, and why." }
    ],
    bank: [
      { q: "Leading is the space between…", o: ["Letters", "Lines of text", "Paragraphs", "Columns"], a: 1, why: "Leading (line spacing) is measured baseline to baseline." },
      { q: "A comfortable line length for body text is about…", o: ["15–20 characters", "45–75 characters", "120–150 characters", "Any length"], a: 1, why: "Around 45–75 characters per line keeps reading easy." },
      { q: "Kerning adjusts the space between…", o: ["Two specific letters", "All letters evenly", "Lines", "Words only"], a: 0, why: "Tracking is overall spacing; kerning is pair by pair." }
    ]
  },
  brand: {
    proof: "One identity project with logo, type, color, applications and a short guideline",
    projects: [
      { t: "Identity for a local business", steps: ["Write a one-page brief", "Sketch 20 logo ideas, pick 3", "Build type and color around the strongest", "Apply it to 5 touchpoints", "Write 4 pages of guidelines"] },
      { t: "Rebrand study", steps: ["Pick a brand with a dated identity", "Audit what works and what doesn't", "Propose a refresh", "Show before and after"] }
    ],
    practice: ["Write a one-paragraph brand brief for a made-up company", "Redraw a logo at favicon size", "Build a 6-color palette with accessible pairs"],
    interview: [
      { q: "How do you start an identity project?", tip: "Brief, audience, competitors, then sketches." },
      { q: "How do you make guidelines others will follow?", tip: "Few rules, clear do and don't, real examples." }
    ],
    bank: [
      { q: "A logo should be tested first at…", o: ["Billboard size", "Its smallest use, like a favicon", "Only in color", "Only on white"], a: 1, why: "If it works tiny and in one color, it works everywhere." },
      { q: "Brand guidelines mainly help…", o: ["Win awards", "Others apply the brand consistently", "Replace the designer", "Pick a font"], a: 1, why: "They let teams use the identity without the original designer." }
    ]
  },
  production: {
    proof: "A print-ready file with a production spec, and a set of exports for web and social",
    projects: [
      { t: "Print-ready piece", steps: ["Design a flyer or packaging panel", "Set bleed, trim and safe areas", "Convert colors for print", "Write a one-page production spec"] },
      { t: "Export kit", steps: ["Take one design", "Export sizes for web, social and email", "Name files consistently", "Check weight and sharpness"] }
    ],
    practice: ["Preflight a PDF and fix what it flags", "Convert an RGB design to CMYK and compare", "Build a reusable export preset"],
    interview: [
      { q: "How do you prepare a file for print?", tip: "Bleed, color mode, resolution, fonts outlined or embedded, proof." },
      { q: "How do you hand off assets to a web team?", tip: "Formats, sizes, naming and a short spec." }
    ],
    bank: [
      { q: "A typical bleed for print is about…", o: ["0 mm", "3 mm (1/8 inch)", "3 cm", "1 inch"], a: 1, why: "About 3 mm or 1/8 inch beyond the trim line." },
      { q: "Print work usually uses the color mode…", o: ["RGB", "CMYK", "HSL", "Hex"], a: 1, why: "Presses print with cyan, magenta, yellow and black inks." }
    ]
  }
};

// Plan tasks added for visual-design roles, placed into the built-in week they belong with.
// `skills` decides which roles get them: a task is kept when its role needs one of its skills.
const ADOBE_AI = L("Adobe Illustrator tutorials", "https://helpx.adobe.com/illustrator/tutorials.html");
const ADOBE_ID = L("Adobe InDesign tutorials", "https://helpx.adobe.com/indesign/tutorials.html");
const ADOBE_AE = L("Adobe After Effects tutorials", "https://helpx.adobe.com/after-effects/tutorials.html");
const PT = L("Practical Typography (free online book)", "https://practicaltypography.com");
const TWT = L("Thinking with Type (book and site)", "https://thinkingwithtype.com");
const GF = L("Google Fonts Knowledge", "https://fonts.google.com/knowledge");
const BEH = L("Behance: brand identity projects", "https://www.behance.net/search/projects?search=brand%20identity");
const SOM = L("School of Motion", "https://schoolofmotion.com");
const T = (week, track, title, detail, hours, skills, res = []) => ({ week, track, title, detail, hours, skills, res });

export const ROLE_TASKS = [
  T(1, "learn", "Typography basics", "Read the summary and the type composition chapters. Note five rules you break today.", 4, ["typography"], [PT]),
  T(2, "learn", "Google Fonts Knowledge: choosing and pairing type", "Work through the choosing type and pairing modules.", 3, ["typography"], [GF]),
  T(3, "learn", "Illustrator essentials", "Pen tool, shapes, type on a path and artboards; follow the beginner tutorials.", 5, ["visual", "brand"], [ADOBE_AI]),
  T(4, "build", "Poster series: three posters on one theme", "One theme, three posters, one grid. Show your sketches and final files.", 10, ["typography", "visual"], [TWT]),
  T(5, "learn", "InDesign essentials", "Master pages, grids, paragraph styles and exporting a print PDF.", 5, ["production", "typography"], [ADOBE_ID]),
  T(6, "build", "Identity project: brief and research", "Pick a real local business or a made-up one. Write the brief, study 5 competitors, collect references.", 6, ["brand"], [BEH]),
  T(7, "build", "Identity project: logo concepts", "Sketch 20 ideas, refine 3, test each at favicon size and in one color.", 10, ["brand", "visual"], [ADOBE_AI]),
  T(8, "build", "Identity project: type, color and system", "Choose type, build an accessible palette, set rules for spacing and imagery.", 10, ["brand", "typography"], []),
  T(9, "build", "Identity project: applications", "Apply the identity to 5 touchpoints: card, sign, social post, packaging or menu, web header.", 12, ["brand", "production"], []),
  T(10, "build", "Identity project: guidelines", "Write 4–6 pages of guidelines with do and don't examples.", 6, ["brand"], []),
  T(11, "build", "Editorial spread", "Lay out an 8-page article or zine with a 12-column grid and paragraph styles.", 10, ["typography", "production"], [ADOBE_ID]),
  T(12, "build", "Print-ready piece with a production spec", "Bleed, trim, CMYK, preflight and a one-page spec for the printer.", 6, ["production"], [ADOBE_ID]),
  T(13, "learn", "After Effects essentials", "Keyframes, easing, shape layers and rendering.", 8, ["motion"], [ADOBE_AE]),
  T(14, "build", "Animated logo or 15-second social spot", "Animate the identity you built; export for web and social.", 10, ["motion", "brand"], [ADOBE_AE, SOM]),
  T(15, "build", "30-second explainer animation", "Script, storyboard, styleframes, then animate one short explainer.", 14, ["motion"], [SOM]),
  T(15, "build", "Write the identity case study", "Brief, process, decisions, final system and applications. Lead with the final work.", 8, ["story", "brand"], []),
  T(16, "build", "Add the projects to your portfolio", "Three strong projects, each with a cover image, one-paragraph summary and process.", 8, ["story", "visual"], []),
  T(17, "practice", "Portfolio walkthrough: 3 projects in 20 minutes", "Record yourself presenting; trim anything that isn't a decision or a result.", 4, ["story", "interview"], []),
  T(18, "practice", "Design critique practice", "Critique 3 identities or posters out loud: what works, what doesn't, one change.", 3, ["interview", "visual"], []),
  T(19, "practice", "Take-home design exercise", "Do a timed 4-hour brand or layout exercise and present it as you would to a team.", 6, ["interview", "brand", "typography"], [])
];

// Search terms per role, for job alerts and AI prompts.
export const roleById = id => ROLES.find(r => r.id === id) || ROLES[0];
