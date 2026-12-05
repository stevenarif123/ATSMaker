# ATS Resume Maker (Build with cto.new and Claude Opus 4.5)

**A free, offline-first resume and cover letter builder that produces ATS-friendly PDFs and Word files.**

ATS Maker runs entirely in your browser. You fill in your details, see the result live in one of 14 templates, check an ATS score against a job description, and export to PDF, DOCX or JSON. Your resume data never leaves your device.

🔗 **[Open the live app →](https://stevenarif.my.id/apps/atsmaker/)**

🇮🇩 Versi Bahasa Indonesia: [README.ID.md](README.ID.md)

## Screenshots

| Landing page | Resume builder | Cover letter |
|---|---|---|
| ![Landing page](screenshoot/landingpage.jpg) | ![Resume builder](screenshoot/builder.jpg) | ![Cover letter](screenshoot/coverletter.jpg) |

## Features

### Resume builder
- **Live preview** that updates as you type, with zoom from 30% to 100%
- **Sections**: personal info and summary, experience (drag to reorder), education, skills, projects, certifications, languages, links, and your own **custom sections**
- **Multiple versions**: keep separate resumes per role, then create, duplicate, rename, switch or delete them
- **Sample resume**: load a filled-in example from the menu to see how a finished resume looks
- **Auto-save** to browser storage on every change

### 14 templates in 5 categories

| Category | Templates | Layout |
|---|---|---|
| Professional | Classic, Professional | Single column, Times |
| Contemporary | Modern, Minimal | Single column, Helvetica |
| Creative | Red Accent, Purple Accent, Rose Modern | Single column, Helvetica |
| Compact | Orange Compact, Indigo Modern, Emerald Compact, Amber Compact | Two columns |
| Sidebar | Teal Sidebar, Slate Sidebar, Cyan Sidebar | Sidebar |

### ATS score
A rule-based score out of 100, recalculated as you edit:

| Category | Points | What it checks |
|---|---|---|
| Section completeness | 20 | Contact details, summary and core sections are filled in |
| Bullet depth | 25 | Bullet count and length, action verbs, measurable results |
| Formatting safety | 20 | No emojis, box-drawing or decorative symbols, no special characters in your name |
| Experience relevance | 20 | Recent roles (last 5 years) with detailed descriptions |
| Length | 15 | Number of filled sections and total amount of text |

Paste a job description to get a **keyword match rate** and a list of missing keywords. The panel shows up to 10 concrete recommendations.

### Cover letter builder
- Three templates: **Formal**, **Modern**, **Minimal**
- Reuses the name and contact details from your active resume
- Create, duplicate, import and export cover letters, just like resumes

### Export and backup
- **PDF**: generated as real text with jsPDF (not a screenshot), so ATS systems can read it and links stay clickable
- **DOCX**: editable Word documents for both resumes and cover letters
- **JSON**: back up your data or move it to another browser, then import it again

### Offline and installable
- Editing, preview, scoring and export all run locally, so the app keeps working if your connection drops while it's open. Opening the app for the first time while offline isn't supported yet.
- Installable as a PWA on desktop and mobile

## Privacy

- Resume and cover letter content is stored only in your browser's `localStorage`. There's no account and no server-side copy.
- Clearing browser data deletes your resumes, so **export a JSON backup regularly**.
- If Firebase is configured, the app records **anonymous usage statistics**: page visits, export counts, device type, and an approximate location (country and city, looked up from your IP address). Resume content is never sent. See [ANALYTICS-SETUP.md](ANALYTICS-SETUP.md).

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, static export) with React 19 |
| Styling | Tailwind CSS 4 with daisyUI 5 |
| State | Zustand 5 with `persist` middleware (`localStorage`) |
| Forms | react-hook-form |
| Drag and drop | @dnd-kit |
| PDF | jsPDF (text-based rendering) |
| Word | docx |
| Analytics (optional) | Firebase Firestore |

## Getting started

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/stevenarif123/ATSMaker.git
cd ATSMaker
npm install
npm run dev
```

Open <http://localhost:3000/apps/atsmaker>. The app is served under the `/apps/atsmaker` base path, including in development.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the static site into `out/` and copy `.htaccess` into it |
| `npm run lint` | Run ESLint |

### Optional: analytics and admin dashboard

Copy `.env.example` to `.env.local` and fill in your Firebase project values. Without it, analytics is switched off and the app works normally. Full setup, including the Firestore security rules in [`firestore.rules`](firestore.rules), is in [ANALYTICS-SETUP.md](ANALYTICS-SETUP.md). The dashboard is at `/apps/atsmaker/admin`.

## Deployment (Apache / Hostinger)

`next build` produces a fully static site in `out/` (`output: 'export'`), so no Node server is needed.

1. Run `npm run build`.
2. Upload the contents of `out/` to `public_html/apps/atsmaker/` on your host.
3. Make sure `out/.htaccess` was uploaded too. The `postbuild` script copies it from `public/.htaccess`.

The `.htaccess` maps clean URLs like `/apps/atsmaker/builder` to the exported `builder.html`:

```apache
RewriteEngine On
RewriteBase /apps/atsmaker/
Options +FollowSymLinks -MultiViews -Indexes

RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{DOCUMENT_ROOT}/apps/atsmaker/$1.html -f
RewriteRule ^(.*)/?$ $1.html [L]

ErrorDocument 404 /apps/atsmaker/404.html
```

**Deploying to a different path?** Change `basePath` in `next.config.js`, then update the same path in `public/.htaccess`, `public/manifest.json`, `public/sw.js`, the icon and manifest URLs in `src/app/layout.tsx`, and the service worker URL in `src/lib/use-service-worker.ts`.

> The `postbuild` script uses the Windows `copy` command. On macOS or Linux, copy `public/.htaccess` to `out/.htaccess` yourself after building.

## Tips for an ATS-friendly resume

- Use standard section names (Experience, Education, Skills) and keep the layout simple.
- Start bullets with an action verb and add a measurable result, for example: "Led a team of 5 to ship the project 2 weeks early".
- Tailor each resume to the job: paste the job description and work through the missing keywords.
- Keep it to one page for junior roles and at most two for senior roles.
- Open the exported PDF and check that you can select the text before you send it.

## Contributing

Bug reports and pull requests are welcome. Open an issue on [GitHub](https://github.com/stevenarif123/ATSMaker/issues) or send a pull request.

## Credits

- **Hermanto Steven Lisu Allo Arif**: creator and maintainer.
- **cto.new and Claude Opus 4.5**: built the first version of the app.
- **Claude Opus 5.5** (via Claude Code): continued development, including
  - tighter Firestore security rules so analytics counters can't be forged or reset
  - an analytics fix so days that start with an export still show up in the dashboard
  - these README files, rewritten to match the current app
  - PDF export improvements: A4 paper, readable dates ("Apr 2022 – Present"), document title and author, and a clickable email

## License

Released under the [MIT License](LICENSE). © 2026 Hermanto Steven Lisu Allo Arif
