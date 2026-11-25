# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Primary users: general job seekers, fresh graduates, and working professionals globally (including Indonesia) who need to build, tailor, and export an ATS-friendly resume and matching cover letter quickly under application deadlines.
- Interface language: English.

## Product Purpose

ATS Maker enables job seekers to create recruiter-ready, ATS-parseable resumes and cover letters with live paper preview, real-time ATS score and job-description keyword matching, multi-version tailoring, and one-click PDF/Word DOCX export — completely free with no account signup.
Success means a visitor opens the site, enters or imports their career data, verifies ATS readiness against a job description, picks a clean layout, and downloads a selectable-text PDF or editable DOCX in minutes.

## Positioning

100% local-first privacy (all resume and cover letter content stays in browser localStorage, works offline as an installable PWA, portable via JSON backup/restore) combined with native text-rendered PDF and editable DOCX export, 14 ATS-compatible templates, multi-version management, and zero login or paywalls under the MIT open-source license.

## Operating Context

- Desktop and mobile web browsers; deployed statically (`output: 'export'`) under `/atsmaker` basePath on Apache (`.htaccess`).
- Core workflows in scope for redesign:
  - Landing Page (`/`): prove the product immediately without signup and route visitors directly into Resume Builder or Cover Letter Studio.
  - Resume Builder (`/builder`): edit 9 structured sections (`Personal`, `Experience` with drag-and-drop, `Education`, `Skills`, `Projects`, `Certifications`, `Languages`, `Links`, `Custom`), switch among 14 templates across 5 categories, manage multiple resume versions, inspect ATS score and job-description keyword match, import/export JSON, and export PDF/DOCX.
  - Cover Letter Studio (`/cover-letter`): create, duplicate, and manage cover letters linked to any saved resume version, switch among 3 templates (`Formal`, `Modern`, `Minimal`), import/export JSON, and export PDF/DOCX.

## Capabilities and Constraints

- Tech stack: Next.js 16 App Router static export, React 19, Tailwind CSS v4, DaisyUI v5, Zustand (`localStorage`), React Hook Form, `@dnd-kit`, jsPDF v4, `docx` v9, Service Worker PWA.
- No user accounts, no cloud resume storage, no resume photo upload (omitted intentionally for ATS compatibility).
- Admin analytics dashboard (`/admin`, Firebase Firestore) is outside the current redesign scope.

## Brand Commitments

- Name: ATS Maker (open-source MIT repository: `https://github.com/stevenarif123/ATSMaker`).
- User-provided design references (4 screenshots) to synthesize selectively rather than copy rigidly: warm stepped split-screen CV workspace, structured section navigator, studio live paper canvas with contextual tools, and editorial serif landing page with live product showcase and FAQ.
- `antislop` + `antislop-ui` enforced in `during` mode alongside `impeccable`.

## Evidence on Hand

- Real shipped routes (`/`, `/builder`, `/cover-letter`), 14 real template definitions (`src/lib/templateConfig.js`), 3 cover letter templates (`Formal`, `Modern`, `Minimal`), client-side ATS scoring & keyword matcher (`src/lib/atsScoring.js`), native PDF/DOCX exporters, and public GitHub repo (`stevenarif123/ATSMaker`).
- Explicit absences (must NOT be fabricated): no customer logo bars, no user counts or review ratings, no testimonials, no fake profile photos, no security/compliance badges.

## Product Principles

- **Privacy by Architecture**: Resume data stays in the browser; never imply cloud accounts, sync, or pricing tiers that do not exist.
- **Document First**: On working screens, the live paper document is the center of gravity; editor and tool controls stay calm, structured, and easy to scan.
- **Progressive Clarity**: Guide users smoothly step-by-step across resume sections so first-time applicants never face form fatigue.
- **Honest Capability**: Show real features, real templates, and real ATS mechanics — zero invented claims or marketing fluff.
- **Accessible Anywhere**: Keyboard-navigable, WCAG AA contrast, touch-friendly targets (>= 44px), and resilient mobile layouts.

## Accessibility & Inclusion

- WCAG AA contrast (4.5:1 normal text, 3:1 large text), visible keyboard focus states, full Tab/Enter/Escape operability, pinch-zoom enabled, `prefers-reduced-motion` honored, and >= 44px touch targets on mobile.
