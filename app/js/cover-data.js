// Cover letters: options, company notes and checks, from the research of Nov 30, 2026
// (deep research report plus LinkedIn posts and community threads, read on the open web).

export const COVER_CHECKED = "2026-11-30";

// Where the text goes. Each one sets sensible defaults for length and layout.
export const MODES = [
  { id: "letter", label: "Full letter", sub: "Upload or attach", len: "standard", letter: true,
    hint: "A one-page letter with your header, a greeting and a sign-off. Downloads as PDF or Word.",
    p: "a full cover letter to upload or attach, one page at most" },
  { id: "textbox", label: "Text box", sub: "Typed into the form", len: "short", plain: true, limit: "chars",
    hint: "Forms strip formatting, so this stays plain text: no bullets or special characters. Set the box's character limit if it has one.",
    p: "plain text to paste into an application form's cover letter box (no formatting, no bullets, no header)" },
  { id: "why", label: "\"Why us?\" answer", sub: "A question on the form", len: "custom", plain: true, limit: "words", question: true,
    hint: "Answer the exact question the form asks. These are read closely: Figma asks for 3–4 sentences, Anthropic suggests 200–400 words.",
    p: "an answer to a question on the application form" },
  { id: "note", label: "Short note", sub: "Additional info field", len: "note", plain: true, limit: "chars",
    hint: "Two or three sentences: one detail from the posting, one matching piece of your work, and a direct ask. Recruiters say this beats a generic letter.",
    p: "a short note for the form's \"additional information\" field: one detail from the posting, one matching piece of their work, and a direct ask" },
  { id: "email", label: "Email", sub: "To a hiring manager", len: "short", subject: true,
    hint: "A short email to the hiring manager or a recruiter, with a subject line. Good after you apply, or when a referral introduces you.",
    p: "a short email to the hiring manager or recruiter, sent after applying" },
  { id: "linkedin", label: "LinkedIn message", sub: "Note or message", len: "note", plain: true, limit: "chars",
    hint: "A connection note can be at most 300 characters. A message to someone you're already connected with can be a little longer. You send it yourself.",
    p: "a LinkedIn message to the hiring manager, written to be sent by them (a connection note has a 300-character limit)" }
];
export const modeById = id => MODES.find(m => m.id === id) || MODES[0];

export const LENGTHS = [
  { id: "note", label: "Note", sub: "40–60 words", min: 40, max: 60 },
  { id: "short", label: "Short", sub: "150–200 words", min: 150, max: 200 },
  { id: "standard", label: "Standard", sub: "250–350 words", min: 250, max: 350 },
  { id: "page", label: "Full page", sub: "350–400 words", min: 350, max: 400 },
  { id: "custom", label: "Custom", sub: "Your limit", min: 0, max: 0 }
];
export const lengthById = id => LENGTHS.find(l => l.id === id) || LENGTHS[2];

export const TONES = [
  { id: "warm", label: "Warm and professional", p: "warm and professional" },
  { id: "direct", label: "Direct and concise", p: "direct and concise" },
  { id: "confident", label: "Confident", p: "confident without hype" },
  { id: "friendly", label: "Conversational", p: "friendly and conversational, the way they'd talk to a colleague" },
  { id: "formal", label: "Formal", p: "formal (for large enterprise or traditional companies)" },
  { id: "curious", label: "Curious", p: "curious, asking the kind of question a designer on the team would" },
  { id: "playful", label: "Light and playful", p: "light and a little playful (only for consumer brands and startups)" }
];

export const STRUCTURES = [
  { id: "story", label: "One project story", hint: "Problem, your role, a decision you made, what changed. Most recommended for designers.", p: "story-led: one project told well (the problem, their role, one decision they made, what changed), linked to the case study" },
  { id: "problem", label: "Their problem, your help", hint: "Name a problem the team likely has, then how you've handled something like it. Also called a pain letter.", p: "problem first: name a problem this team likely faces (from the posting), then show how they have handled something similar" },
  { id: "match", label: "Requirements match", hint: "Two or three of their requirements, each with your proof. Good for text boxes.", p: "requirements match: pick 2 or 3 requirements from the posting and give one piece of evidence for each" },
  { id: "classic", label: "Classic four paragraphs", hint: "Hook, proof, fit, close.", p: "classic four short paragraphs: hook, proof (one project), fit (how they work and why this team), close with a next step" },
  { id: "observation", label: "Product observation", hint: "Open with something specific you noticed using their product.", p: "open with a specific, respectful observation about their product that they noted, then connect it to their work" }
];

export const OPENINGS = [
  { id: "product", label: "Something specific about their product", p: "open with something specific about their product or a problem it solves" },
  { id: "result", label: "A result from your work", p: "open with a result from their work that matches this role (only a result they wrote down)" },
  { id: "reason", label: "Your reason for this company", p: "open with their own reason for wanting this company (from their words)" },
  { id: "person", label: "A person or event that connected you", p: "open with the person, referral or event that connected them to this team (only if they named one)" }
];

export const STYLE_CHIPS = [
  { id: "plain", label: "Plain words", p: "plain words, no jargon" },
  { id: "shortsent", label: "Short sentences", p: "mostly short sentences, with some variation" },
  { id: "us", label: "American spelling", p: "American English spelling" },
  { id: "noex", label: "No exclamation marks", p: "no exclamation marks" },
  { id: "fewi", label: "Few sentences starting with \"I\"", p: "don't start most sentences with \"I\"" },
  { id: "bullets", label: "Up to 3 bullets", p: "you may use up to 3 short bullet points for evidence (not in plain-text modes)" },
  { id: "ps", label: "A P.S. line", p: "end with a one-line P.S. pointing to one case study" }
];

export const SIGNOFFS = ["Best regards", "Thank you", "Kind regards", "Sincerely", "Best"];

// Phrases recruiters say mark a generic or machine-written letter (research, community threads).
export const BANNED = ["I am writing to express", "I'm writing to express", "I am writing to apply", "I am excited to apply", "I'm excited to apply", "I am thrilled", "I'm thrilled", "passionate", "dynamic team", "fast-paced environment", "great cultural fit", "perfect fit", "leverage my skills", "I believe I would be", "eager to contribute", "delve", "tapestry", "synergy", "go-getter", "team player", "think outside the box", "hit the ground running", "To Whom It May Concern", "Dear Sir or Madam", "I am confident that", "unique blend", "proven track record", "in today's"];
const GENERIC_OPEN = /^(dear [^\n]*\n+)?\s*(i am writing|i'm writing|i am excited|i'm excited|please accept|my name is|i would like to apply|i wish to apply|i am applying|i'm applying|with great (interest|enthusiasm)|i am pleased)/i;
export const genericOpen = body => GENERIC_OPEN.test((body || "").trim());

// What each company's form asks for. field: none | optional | why | questions | unknown.
// conf: how sure the research was. Forms change per posting, so always check the live one.
export const COMPANY_NOTES = [
  { id: "amazon", names: ["amazon", "aws", "amazon web services"], field: "none", conf: "High",
    note: "Amazon doesn't accept cover letters. Put the effort into resume bullets and screening answers written as short stories that show Leadership Principles such as Customer Obsession, Ownership and Dive Deep, without naming them.",
    mode: "", src: "Glassdoor, quoting amazon.jobs" },
  { id: "google", names: ["google", "alphabet", "youtube"], field: "optional", conf: "High",
    note: "Optional on Google's form. You can apply to up to 3 roles in 30 days. If you write one, use the shape Google recommends for resume bullets: what you accomplished, how it was measured, how you did it.",
    mode: "letter", src: "Google Careers Help" },
  { id: "microsoft", names: ["microsoft", "linkedin corporation"], field: "optional", conf: "Medium",
    note: "A Microsoft staffing manager said a cover letter isn't required. A short, personal note to someone on the team, or a referral, does more.",
    mode: "email", src: "Microsoft staffing manager via Fox News (pre-2024)" },
  { id: "meta", names: ["meta", "facebook", "instagram"], field: "unknown", conf: "Low",
    note: "Many Meta application flows reportedly have no cover letter field. Check the posting; if there's no field, put the effort into the portfolio.",
    mode: "", src: "Secondary reports" },
  { id: "apple", names: ["apple"], field: "optional", conf: "Medium-low",
    note: "Accepted but optional; a referral matters more. The letter's own polish is judged, so craft and attention to detail count.",
    mode: "letter", src: "Duke career services (2023)" },
  { id: "netflix", names: ["netflix"], field: "unknown", conf: "Low",
    note: "Netflix's talent lead advises reading the culture memo first. Show judgment, candor and ownership through one example; don't quote the memo back.",
    mode: "letter", src: "Business Insider (Jan 2020)" },
  { id: "openai", names: ["openai"], field: "none", conf: "Medium",
    note: "No cover letter on the forms sampled (0 of 46, Oct 2026). Product Designer roles are listed in San Francisco and Seattle. Put the effort into the portfolio.",
    mode: "", src: "Third-party check of OpenAI's Ashby forms" },
  { id: "anthropic", names: ["anthropic"], field: "why", conf: "High", ai: "draft-first",
    note: "Optional cover letter plus a \"Why Anthropic?\" answer (about 200–400 words). Anthropic asks candidates to draft application answers themselves; AI may help refine afterward. Read and confirm the policy on the live posting. Design roles value designers who use AI tools in their own practice.",
    mode: "why", question: "Why Anthropic?", words: [200, 400], src: "Anthropic's Greenhouse postings; Fortune" },
  { id: "figma", names: ["figma"], field: "why", conf: "High",
    note: "Asks for 3–4 sentences on why you want to join Figma, plus an optional cover letter. Show craft, systems thinking, prototyping and storytelling.",
    mode: "why", question: "Please share 3-4 sentences on why you want to join Figma.", words: [50, 90], src: "Figma's Greenhouse postings" },
  { id: "stripe", names: ["stripe"], field: "why", conf: "Medium",
    note: "Optional letter plus 1–3 short free-response questions such as \"Why Stripe?\". A writing-heavy culture: answers are read as writing samples, so be dense and precise.",
    mode: "why", question: "Why Stripe?", words: [100, 200], src: "Third-party application guides" },
  { id: "airbnb", names: ["airbnb"], field: "optional", conf: "High",
    note: "Optional letter, uploaded or typed in. Design roles require a portfolio. A design-led company: the letter's layout and hierarchy get noticed.",
    mode: "letter", src: "Airbnb's Greenhouse postings" },
  { id: "pinterest", names: ["pinterest"], field: "optional", conf: "High",
    note: "The Product Designer form has a cover letter field.",
    mode: "letter", src: "Pinterest's Greenhouse posting" },
  { id: "spotify", names: ["spotify"], field: "none", conf: "High",
    note: "No cover letter field on the Product Designer form; a portfolio link is required. The portfolio carries the application.",
    mode: "", src: "Spotify's Lever form (checked Nov 30, 2026)" },
  { id: "atlassian", names: ["atlassian", "trello", "loom"], field: "unknown", conf: "Medium-low",
    note: "Its forms collect cover letters; whether one is required is unclear. Values matter (\"Open company, no bullshit\", \"Don't #@!% the customer\") and interviews include a values round. Show them through an example.",
    mode: "letter", src: "Atlassian careers privacy notice" },
  { id: "shopify", names: ["shopify"], field: "questions", conf: "Low",
    note: "Reportedly uses its own application questions (for example a product you recently started using, or a project you're proud of) instead of a letter.",
    mode: "why", src: "Reported for Shopify's APM program" },
  { id: "salesforce", names: ["salesforce", "tableau", "slack"], field: "unknown", conf: "Low",
    note: "Applications go through Workday, usually with an optional upload. Values: Trust, Customer Success, Innovation, Equality, Sustainability. Show one through a story; don't list them.",
    mode: "letter", src: "Inferred" },
  { id: "smartsheet", names: ["smartsheet"], field: "optional", conf: "High",
    note: "Optional letter (attach or type it in). A portfolio, and its password if it has one, is required. Enterprise SaaS: design systems and accessibility (WCAG) are worth showing.",
    mode: "textbox", src: "Smartsheet's Greenhouse postings" },
  { id: "remitly", names: ["remitly"], field: "unknown", conf: "Low",
    note: "Product Designer postings stress working closely with PMs, engineers, researchers and writers. Regulated, high-trust finance for people sending money across borders.",
    mode: "letter", src: "Remitly careers" },
  { id: "redfin", names: ["redfin"], field: "unknown", conf: "Very low",
    note: "Rocket Companies bought Redfin in 2025, so hiring may run through Rocket's systems. Check the live posting.",
    mode: "letter", src: "News reports" },
  { id: "workday", names: ["expedia", "expedia group", "zillow", "t-mobile", "nordstrom", "starbucks", "rei", "docusign", "boeing", "adobe", "uber", "nvidia", "alaska airlines"], field: "unknown", conf: "Low",
    note: "Many large employers use Workday or their own portal, usually with an optional upload. Check the live posting.",
    mode: "letter", src: "Inferred" }
];
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
export function noteFor(company) {
  const c = norm(company); if (!c) return null;
  return COMPANY_NOTES.find(n => n.names.some(x => c === x || c.startsWith(x + " ") || c.endsWith(" " + x))) || null;
}
export const FIELD_LABEL = { none: "No cover letter", optional: "Optional", why: "Short \"why us\" questions", questions: "Their own questions", unknown: "Check the posting" };

// The checklist shown in the Guide tab.
export const MUST = [
  "The right company, role and hiring manager or team name",
  "Your portfolio link, plus one specific case study link",
  "An opening tied to their product or problem: most readers only see the first 2–3 sentences",
  "One project story: the problem, your role, a decision you made, who you worked with, what changed",
  "A \"why this company\" sentence only you could write",
  "2–3 words from the posting, used naturally",
  "Where you're based, or another local signal",
  "A clear close with a next step",
  "Within the length or character limit; one page at most",
  "A file named FirstName-LastName-Cover-Letter-Company, as a text PDF or Word file, or plain text for a form box"
];
export const AVOID = [
  "Generic or recycled text, or a leftover name or placeholder from another letter",
  "Repeating your resume line by line",
  "Listing values, adjectives or tools without an example",
  "Stock phrases such as \"I am writing to express\" or \"passionate\"",
  "Numbers or results you can't back up",
  "\"To Whom It May Concern\"",
  "Heavily designed layouts, image-only PDFs, or links that need a password you didn't share",
  "Sending a letter where the company says it doesn't accept one"
];

// Key findings for the Guide tab, each with where it came from.
export const FINDINGS = [
  { h: "A tiebreaker, not a gate", t: "High-volume recruiters mostly skip letters; design managers read them more often, usually at the shortlist. Only about a quarter of reviewers mark you down for skipping an optional letter, so a generic letter does more harm than none.", s: [["ResumeGo (2020, 236 recruiters)", ""], ["Novoresume HR survey (2026)", "https://novoresume.com/career-blog/cover-letter-statistics"]] },
  { h: "The first lines carry it", t: "In a 2026 poll of 22 hiring managers, about 70% skim only the first 2–3 sentences. Open with something specific to the company and the role.", s: [["DEV: 22 hiring managers (2026)", "https://dev.to/charliemorrison/the-cover-letter-is-mostly-dead-in-2026-i-asked-22-hiring-managers-what-replaced-it-1en1"]] },
  { h: "Short notes are replacing long letters", t: "Where there's no field, a 2–3 sentence note in \"additional information\" or a LinkedIn message to the hiring manager works. A longer letter still helps when it's asked for, when you're changing careers or relocating.", s: [["DEV: 22 hiring managers (2026)", "https://dev.to/charliemorrison/the-cover-letter-is-mostly-dead-in-2026-i-asked-22-hiring-managers-what-replaced-it-1en1"]] },
  { h: "Design managers read for judgment", t: "One project told well: what you decided and what changed because you were there, with a link to the case study. Writing is read as evidence of how you'll communicate design.", s: [["Jobscan, product designer letters (2026)", "https://www.jobscan.co/cover-letter-examples/product-designer"], ["NN/g: apply for a UX job (Jan 2025)", "https://www.nngroup.com/articles/apply-secure-ux-job/"]] },
  { h: "AI help is fine; AI-sounding text isn't", t: "About half of hiring managers accept AI help with drafting or proofreading. What they drop is generic text. In a study of 5 million letters, AI made letters more tailored, but tailoring stopped standing out; time spent editing went with more offers.", s: [["TopResume (May 2025, 600 managers)", ""], ["Cui, Dias and Ye, arXiv 2509.25054", "https://arxiv.org/abs/2509.25054"], ["LeadDev (Dec 2025)", "https://leaddev.com/hiring/cover-letters-used-to-mean-something"]] },
  { h: "Big tech mostly doesn't need one", t: "Amazon doesn't accept letters; Google and Microsoft list them as optional; Spotify and OpenAI's sampled forms have no field. Figma, Anthropic and Stripe ask short \"why us\" questions instead, and those are read closely.", s: [["Google Careers Help", "https://support.google.com/googlecareers/answer/6095391?hl=en"], ["Figma on Greenhouse", "https://job-boards.greenhouse.io/figma/jobs/6231027004"]] },
  { h: "Forms and files", t: "Text boxes strip formatting: paste plain text. Upload a text-based PDF or Word file, never an image of a page. Follow the posting if it names a format. Avoid \"To Whom It May Concern\"; if no name is listed, use the team (\"Dear Figma Design Hiring Team\").", s: [["NN/g: apply for a UX job (Jan 2025)", "https://www.nngroup.com/articles/apply-secure-ux-job/"]] }
];
