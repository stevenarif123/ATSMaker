---
version: 1
slug: "src-app-app-builder-page-jsx"
primary_target: "src/app/(app)/builder/page.jsx"
related_targets: ["src/app/(app)/cover-letter/page.jsx"]
---

# Operate Surface Brief: ATS Maker Resume Builder & Cover Letter Studio

## Direction contract

- **THESIS**: A calm, paper-first three-zone workbench where job seekers edit structured career data step by step on pure white paper while inspecting a realistic scaled sheet (or live ATS readiness analysis) on a tactile drafting desk beside it.
- **OWN-WORLD**: Architectural Paper Studio (`#16181D` compact ink topbar, `#F6F7F9` section navigator rail, `#FFFFFF` focused form canvas with sticky step footer, `#E8EBEF` drafting desk framing the `#FFFFFF` document sheet, and `#C6411E` Signal Vermilion strictly for primary exports and active state dots).
- **STORY**: Users navigate the 9 resume sections cleanly via either the left index rail (with completion checkmarks and item counts) or `Previous` / `Next` footer steppers, switch seamlessly between `Live Paper` and `ATS Check` on the right desk without scrolling below the fold, load a labeled sample resume in 1 click if starting fresh, manage versions or backups cleanly, and move to Cover Letter Studio using the same topbar switcher.
- **FIRST VIEWPORT**: Compact 56px dark ink topbar (`ATS Maker` + `Resume | Cover Letter` workspace switch + active version selector + live `ATS` pill + File menu + `Export PDF` split CTA), left section rail with `Sections 0/9` progress track, focused active section form, and sticky right desk toolbar (`Live Paper | ATS Check`, zoom `tabular-nums`, `TemplateSelector`) over the paper document.
- **FORM**: Grounded in `seed:bbf2206d622c7e51` (crisp white stock, fixed comfortable form measure, shoulder thumb-index navigation rail, tabular numerical readouts, hairline 1px dividers `#E2E5EA` instead of nested cards, focus-gated destructive actions isolated in menus/footers, no purple/cyan chrome, no fake names, no em-dashes).
- **FINISH**: Full `npm run lint`, `npx tsc --noEmit`, `npm run build`, `impeccable detect`, desktop `1440x900` + mobile `390x844` browser click-through covering every control, modal, drawer, and mobile switcher, fresh review, and `DESIGN.md` documentation.
