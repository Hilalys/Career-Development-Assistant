# Career Development Assistant

![The Career Development Assistant logo beside the overview dashboard](app/docs/images/project-banner.png)

## Watch the demo

[![A walkthrough of Career Development Assistant: overview, task details, skill ratings, Resume Tailor, cover letters, portfolio research, interview prep, applications, lock-in, weekly review and plan rebuild](app/review/demo.gif)](https://hilalys.github.io/Career-Development-Assistant/review/)

The preview plays here without sound, with captions. [Watch it with voiceover](https://hilalys.github.io/Career-Development-Assistant/review/) · [Transcript](app/review/demo.vtt) · [MP4](app/review/demo.mp4)

Career Development Assistant is a free, open-source browser app that turns a design career goal into a weekly plan. Pick your target role, from Product Designer and UX Researcher to Graphic, Brand or Motion Designer, and get a week-by-week plan of courses, portfolio projects and job-search tasks, plus resume, cover letter, portfolio and interview tools. No account is required.

## How to use this tool

1. [Open Career Development Assistant](https://hilalys.github.io/Career-Development-Assistant/) in your browser. No account, download, or coding is needed. If the app isn't available, you can watch the demo above.
2. **Start with one task.** Open **Weekly plan**, choose a task to see its steps, links, and time estimate, and check it off when you're done.
3. **Make it yours (optional).** Open **Settings → About you**. Under **Your career**, choose your target role, career stage and aim. Under **Your plan**, set your weekly hours, what you already have, and your skill levels. Choose **Rebuild my plan** and pick a start date. Add your city in **Settings → Location** for local job alerts, events and communities.
4. **Track your progress.** Open **Weekly review** to see what you completed. Use **Applications** to save roles and track next steps.
5. **Keep a backup.** Progress stays in the browser you use. Press **Save status** on Overview, or go to **Settings → Backup and export → Download backup** before switching browsers or clearing browser data.

![Settings → About you: choose your target role, career stage and aim, then set your hours and skill levels](app/docs/screenshots/settings-about.png)

## Roles

| Product and UX | Visual design |
|---|---|
| Product Designer · UX Designer · UI / Visual Product Designer · UX Researcher · Content Designer / UX Writer · UX Engineer / Design Technologist | Graphic Designer · Brand / Identity Designer · Motion Designer |

Your role decides which skills you track and their targets, which projects are in your plan, and which job titles your alerts search for. Visual roles get their own projects: a poster series, an identity system, editorial and print work, and motion pieces.

## Features

| Feature | What you can do |
|---|---|
| **Weekly plan** | Follow a plan in four phases: 25 weeks at 35 hours a week, more weeks if you have fewer hours. Tasks include time estimates, links, and the skills they build. Unfinished tasks carry over. |
| **Make it yours** | Set your role, career stage, aim, location, hours and skill levels, then rebuild: the plan keeps what your role needs, skips what you already know and fits your pace. |
| **Lock-in weeks** | Give a week, or a few, to one focus such as your portfolio. Later weeks move forward so nothing gets squeezed. |
| **Today and stopwatch** | Drag tasks into today's list and log time on a task, course or skill. |
| **Weekly review and Save status** | Review hours against plan, tasks done, applications, events and skills. Save status keeps restore points of your progress. |
| **Skills** | Track the skills your role needs, with projects, practice and quick tests. Re-rate every four weeks. |
| **Courses & resources** | Explore about 130 courses, books, videos and guides tied to the plan. |
| **Resume and Resume Tailor** | Build resume versions, check that they fit on one page, export to PDF or Word, match them to a job post, and check them against your LinkedIn profile. |
| **Cover letters** | Write a letter, a form answer or a short note for each job, with a guide to what recruiters read and what each company's form asks for. |
| **LinkedIn** | Use the profile checklist, draft posts, and track when you publish. |
| **Portfolio** | Plan case studies, track your website's launch checklist, read research-backed insights, and study example portfolios. |
| **Interview prep** | Review company interview loops, rehearse your portfolio presentation, and use design challenges, a story bank and timed practice. |
| **Applications and strategy** | Track roles from saved to offer, review response rates and weekly goals, and keep contacts and local design communities in view. |
| **What's new** | Browse weekly links from design publications. Like, mark as read, or save articles to your library. |

## How it works

![The built-in plan: four phases and four tracks](app/docs/images/phases.svg)

![How Rebuild my plan fits the plan to you](app/docs/images/rebuild.svg)

![Your week: plan, today, stopwatch, review](app/docs/images/weekly-loop.svg)

## Screenshots

![Overview: this week's tasks, hours, applications and skill growth](app/docs/screenshots/overview.png)

| Weekly plan | Skills |
|---|---|
| ![Weekly plan](app/docs/screenshots/plan.png) | ![Skills](app/docs/screenshots/skills.png) |
| **Cover letters** | **Portfolio insights** |
| ![Cover letters guide](app/docs/screenshots/cover-guide.png) | ![Portfolio insights](app/docs/screenshots/portfolio-insights.png) |
| **Resume** | **Lock-in weeks** |
| ![Resume builder](app/docs/screenshots/resume.png) | ![Set a lock-in week](app/docs/screenshots/lockin.png) |
| **Applications** | **Strategy & networking** |
| ![Applications](app/docs/screenshots/applications.png) | ![Strategy and networking](app/docs/screenshots/strategy.png) |
| **Weekly review** | **Dark mode** |
| ![Weekly review](app/docs/screenshots/review.png) | ![Overview in dark mode](app/docs/screenshots/overview-dark.png) |

Screenshots show demo data for a fictional designer in Austin, TX.

## Start over, reset and backup

- **Settings → Plan → Start the plan over**: a fresh Week 1 this or next Monday. Clears ticks and today's list, and optionally logged hours and reviews.
- **Settings → Reset**: reset one section, or everything.
- **Settings → Backup and export**: download a JSON backup and restore it on another device, or export CSVs. Restore points from **Save status** are listed in Settings too.

## AI features

In a [supported desktop version of Chrome](https://developer.chrome.com/docs/modern-web-guidance/guides/built-in-ai/language-model), open the app and go to **Settings → AI**. Choose **Set up on-device AI** if Chrome needs to download its model, or turn on **AI suggestions** if it is already installed. No account or API key is needed. This is optional: the planner and weekly reading list work in other browsers too.

AI can help draft skill plans, tailor resume text, write cover letters, suggest lock-in tasks, and give practice feedback, pitched at your role, stage and aim. It doesn't browse the web, and drafts can be wrong, so review them before using them. Inside a Claude artifact, the existing Claude AI and scheduled feed still work when enabled there.

## Privacy

In the standalone web app, your planner data and reading history are stored in the browser you use (keys start with `cda:`). Chrome's optional AI runs on your device after a one-time model download. The public reading list is the same for every visitor. If you instead use the app inside Claude, it may use your Claude account to sync data or generate suggestions.

## Credit and license

Made by [Hilalys](https://github.com/Hilalys). Released under the [MIT License](app/LICENSE): use it, change it and share it, keeping the copyright notice.
