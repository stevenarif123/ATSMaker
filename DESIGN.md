---
name: ATS Maker
description: Architectural Paper Studio design system for local-first ATS resume and cover letter drafting
colors:
  paper-white: "#ffffff"
  surface-subtle: "#f6f7f9"
  drafting-desk: "#e8ebef"
  ink-charcoal: "#16181d"
  ink-charcoal-border: "#2a2e37"
  ink-primary: "#14171f"
  ink-muted: "#4b5563"
  border-hairline: "#e2e5ea"
  border-input: "#d1d5db"
  signal-vermilion: "#c6411e"
  signal-vermilion-hover: "#a93516"
  signal-vermilion-active: "#8e2b11"
  signal-vermilion-soft: "#fdf2ee"
  signal-vermilion-tint: "#f3d1c6"
  signal-vermilion-ink: "#9a2f13"
  status-success: "#157347"
  status-warning: "#a16207"
  status-error: "#b91c1c"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "3.35rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.signal-vermilion}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.signal-vermilion-hover}"
  button-dark:
    backgroundColor: "{colors.ink-charcoal}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-outline:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  input-field:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
---

# Design System: ATS Maker

## Overview

**Creative North Star: "The Architectural Paper Studio"**

ATS Maker treats resume and cover letter authoring like drafting on a bright architectural table. The user's own document sits centered on cool architectural stone as a crisp white paper sheet, while editor inputs, navigation rails, and tool bars frame it with quiet structural discipline.

Instead of decorative glassmorphism, radial blur glows, or rainbow category banners, hierarchy comes strictly from solid surface planes, 1px hairline dividers, upright editorial serif headlines on the landing surface, and a single reserved primary accent reserved for exports and active state markers.

**Key Characteristics:**
- Pure white paper and form surfaces anchored by a deep charcoal studio topbar and cool drafting desk.
- Upright Roman editorial serif headlines paired with crisp humanist sans-serif form controls and tabular numerals.
- Flat structural elevation using 1px hairlines instead of nested cards.
- One deliberate warm vermilion primary accent strictly kept below 10% of screen area.

## Colors

The palette contrasts high-clarity neutral paper planes against deep charcoal navigation chrome and a single warm vermilion action voice.

### Primary
- **Signal Vermilion** (`#c6411e`): Primary call-to-action buttons (`Export PDF`, `Open Resume Builder`, `Save` form actions) and the active navigation indicator dot. White ink on this surface meets WCAG AA text contrast.
- **Vermilion Soft Tint** (`#fdf2ee`) and **Vermilion Deep Ink** (`#9a2f13`): Subtle selected-state tinting for active template cards, active version tiles, and inline action links.

### Neutral
- **Paper White** (`#ffffff`): Landing canvas, focused editor pane, form inputs, modals, and live printed document sheets.
- **Subtle Surface Gray** (`#f6f7f9`): Left section navigator rail, feature walkthrough inspection plate, secondary cards, and segmented control tracks.
- **Drafting Desk Gray** (`#e8ebef`): Recessed preview workbench backdrop framing live resume and cover letter sheets.
- **Deep Ink Charcoal** (`#16181d`) with **Charcoal Border** (`#2a2e37`): Studio workspace topbars and the landing page closing anchor band.
- **Primary Ink** (`#14171f`) and **Muted Ink** (`#4b5563`): Primary headings/body and secondary descriptions/hints.
- **Hairline Border** (`#e2e5ea`) and **Input Border** (`#d1d5db`): Structural seams separating sections, lists, and form controls.

### Semantic Status
- **Verified Emerald** (`#157347`), **Amber Caution** (`#a16207`), and **Alert Crimson** (`#b91c1c`): Restricted strictly to ATS readiness scores, keyword match chips, form validation errors, and destructive confirmations (`Clear Resume Data`, `Delete`).

### Named Rules
**The One Voice Rule.** Signal Vermilion (`#c6411e`) is reserved for primary actions and active state signifiers so it covers at most 10% of any viewport.

**The Paper Plane Rule.** Never place decorative background grids, blurred glow orbs, or warm cream gradients behind UI surfaces. Let pure white, light architectural gray, and drafting stone define spatial zones cleanly.

## Typography

**Display Font:** `Source Serif 4` (`Source_Serif_4`, Georgia fallback)
**Body Font:** `Public Sans` (`Public_Sans`, system sans fallback)

**Character:** Upright Roman `Source Serif 4` gives landing headlines editorial authority without resorting to italic display tropes, while `Public Sans` keeps multi-field forms, section rails, and dense ATS breakdowns legible down to 12px.

### Hierarchy
- **Display** (600, `clamp(2.25rem, 4.2vw, 3.35rem)`, `1.1`): Landing hero `h1` only, balanced line wrapping (`text-wrap: balance`).
- **Headline** (600, `1.875rem`–`2.25rem`, `1.15`): Major landing section `h2` headings.
- **Title** (600, `1.125rem`, `1.35`): Workspace section headings (`Personal Information`, `Work Experience`, `Cover Letter Studio`).
- **Body** (400, `0.875rem`–`1rem`, `1.6`): Descriptions, form values, and FAQ prose capped at `58ch`–`65ch` with `text-wrap: pretty`.
- **Label** (600, `0.75rem`, `1.3`, `0.02em`): Topbar switches, section counts, zoom readouts, badges, and buttons (`>= 12px` across all UI chrome).

### Named Rules
**The Upright Serif Rule.** Render `Source Serif 4` strictly in upright Roman weight; never pair oversized italic serifs with eyebrow pill badges above headings.

**The Tabular Readout Rule.** Apply `font-variant-numeric: tabular-nums` to ATS readiness scores, zoom percentages, step counters, section item counts, and version timestamps.

## Layout

Two layout grammars share one token core:
- **Persuade (`/` Landing):** Centered `max-w-7xl` container (`px-5 sm:px-6 lg:px-8`), 56px slim navigation bar, centered editorial hero framing an asymmetric 12-column `<LandingShowcase />`, followed by asymmetric 12-column interactive `<LandingWalkthrough />` (5/7 split), Cover Letter companion band on `#f6f7f9`, 12-column `<LandingFaq />` (4/8 split), dark closing anchor band, and compact footer.
- **Operate (`/builder` & `/cover-letter`):** Full-viewport workbench below a sticky 56px `#16181d` topbar. Desktop uses a persistent 3-zone grid in Builder (`208px`–`224px` left section rail, `flex-1` white form canvas capped at `max-w-2xl` with sticky step footer, and `45%`–`46%` right drafting desk) and 2-zone split in Cover Letter Studio. Mobile (`< lg`) switches to a full-width 40px-tall segmented view bar (`Edit | Preview | ATS`) plus a scrollable section strip.

## Elevation & Depth

Surfaces are **flat by default**. Structural separation comes from background plane shifts (`#ffffff` / `#f6f7f9` / `#e8ebef`) and 1px hairline borders (`#e2e5ea`). Elevation shadows appear only when physically warranted: on live printed document sheets resting on the drafting desk (`--shadow-paper`) and on floating popovers/modals (`--shadow-popover`).

### Named Rules
**The Flat-By-Default Rule.** Never nest bordered, shadowed cards inside another bordered container. Inside panels such as `ATSScorePanel` and `LandingWalkthrough`, separate internal groups with 1px horizontal hairlines (`divide-y`) instead of inner card boxes.

## Shapes

Consistent crisp corners across interactive primitives: `6px` (`--radius-sm`) for inline badges and segmented tabs, `8px` (`--radius-md`) for buttons, form inputs, section items, and nav rows, and `12px` (`--radius-lg`) for showcase frames, modals, and floating popovers. Printed resume sheets use sharp square paper corners inside the drafting desk.

## Components

Every component keeps uniform border geometry, generous touch targets (`>= 36px` compact desktop controls, `>= 40px` mobile toggles, `>= 44px` primary CTAs), and immediate `:focus-visible` vermilion outlines.

### Buttons
- **Shape:** `8px` rounded corners (`border-radius: 8px`), solid 1px border geometry.
- **Primary:** Signal Vermilion `#c6411e` with pure white text (`padding: 8px 16px`), darkening to `#a93516` on hover. Reserved for topbar `Export PDF` split CTA and primary form submission.
- **Dark:** Ink Charcoal `#16181d` with white text for structural progression (`Next: Experience`, `Add Role`, `Open Cover Letter Studio`).
- **Outline / Ghost:** Crisp `#ffffff` with `#d1d5db` stroke for secondary choices (`Previous`, `Cancel`, `Pull Resume Contact`).

### Inputs & Section Forms
- **Style:** Pure white `#ffffff` background, 1px `#d1d5db` border, `8px` radius, minimum `42px` height, warm vermilion text caret.
- **Focus:** Border shifts to `#c6411e` with a crisp `3px` subtle warm focus ring (`rgba(198, 65, 30, 0.14)`).
- **Sub-forms:** Unified neutral `#f6f7f9` header strip with 1px `#e2e5ea` border (no pastel rainbow form banners).

### Popovers, Modals & Dropdowns
- **Popover Surface:** Opaque `#ffffff` with 1px `#e2e5ea` border and `--shadow-popover` (`0 12px 28px rgba(15, 23, 42, 0.12)`). Parents of dropdown menus keep `overflow-visible` so menus never clip.
- **Destructive Actions:** Isolated below hairline dividers inside the `File` dropdown (`Clear Resume Data`, `Delete Current Letter`) and always gated by an Escape-dismissible `ConfirmModal`.

### Signature Component: Live Drafting Desk
- A sticky 1px-bordered white utility toolbar (`Live Paper | ATS Check` segmented toggle, `tabular-nums` zoom controls with `Fit` reset, and opaque `TemplateSelector` or cover-letter format switcher) suspended directly above a `#e8ebef` desk surface carrying the real-time scaled document sheet (`--shadow-paper`).

## Do's and Don'ts

### Do:
- **Do** isolate Signal Vermilion (`#c6411e`) strictly to primary export/creation CTAs and the active step marker.
- **Do** keep all functional UI text (buttons, links, nav items, timestamps, footer links) at `12px` (`text-xs`) or larger.
- **Do** use en-dashes (`–`) for date ranges and commas or colons in prose, keeping `—` em-dashes out of UI copy.
- **Do** verify every interactive dropdown and modal supports both outside-click dismissal and `Escape`.

### Don't:
- **Don't** place eyebrow pill chips or uppercase kickers directly above headings (`h1`, `h2`, `h3`).
- **Don't** add gradient text fills, background grid lines, blurred orbs, `glass-card` translucency, or decorative pulsing dots.
- **Don't** add fabricated user counts, star ratings, fake testimonials, avatars, or synthetic placeholder names like `John Doe` or `Acme Corp`.
- **Don't** wrap absolutely-positioned dropdowns inside `overflow-hidden` sticky headers.
