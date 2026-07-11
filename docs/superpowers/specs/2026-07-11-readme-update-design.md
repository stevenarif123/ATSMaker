# Design Spec: README Updates and Alignment

**Date:** 2026-07-11  
**Status:** Under Review  
**Topic:** Aligning README.md and README.ID.md with actual project features, architecture, and deployment configurations.

## Goal

The objective is to update `README.md` (English) and `README.ID.md` (Indonesian) to represent the actual, current state of the ATSMaker application. The existing READMEs only list 4 templates and omit details of crucial technical systems like IndexedDB dual-persistence, Firebase Firestore logs, PWA offline prompts, and Hostinger-specific Apache routing configurations.

## Proposed Scope of Updates

We will overhaul both README documents to include the following sections:

### 1. Accurate Feature Set
- **14 Professional Templates**: Document the 14 available templates grouped across 5 categories (`Professional`, `Contemporary`, `Creative`, `Compact`, `Sidebar`), detailing their layouts (single-column, two-column, sidebar) and accent styles.
- **ATS Score Analysis**: Highlight the rule-based calculation (Section Completeness, Bullet Quality/Action Verbs, Formatting Safety, Experience Quality, Resume Length) and the real-time job description keyword match analysis.
- **Integrated Cover Letter Builder**: Explicitly detail the support for generating and exporting cover letters in multi-format.

### 2. Actual Tech Stack & Architecture
- **Framework & Runtime**: Next.js 16 (React 19, React DOM 19) configured as a Single Page Application (SPA) with static export output.
- **Styling**: Tailwind CSS v3 with DaisyUI v4, utilizing glassmorphism and transition effects.
- **State & Storage**: Zustand v5 with persistence middleware, featuring a **Dual-Persistence** strategy:
  - **IndexedDB**: Main storage via `idb-keyval` for offline-first reliability.
  - **localStorage**: Fallback and secondary backup.
- **Document Export**: Pure client-side PDF (`jsPDF` with parseable selectable text rendering) and Word DOCX (`docx` package).
- **Firebase Firestore**: Logging daily visits, download counts, and geolocation stats for the admin panel dashboard.

### 3. Comprehensive Hostinger / Apache Deployment Guide
- Document the basePath configuration (`/atsmaker`) required for deploying to a subdirectory.
- Provide the complete, tested `.htaccess` file contents used to map Next.js static export paths (like `/builder`, `/cover-letter`, and `/import`) to their compiled HTML formats, eliminating the 403 Forbidden and routing errors.
- Document the automated postbuild script that copies the `.htaccess` from `public/` to the build output (`out/`).

---

## Files to Modify

* `README.md` (English version)
* `README.ID.md` (Indonesian version)

---

## Verification Plan

### Manual Verification
- Verify that all technical specifications listed in the READMEs match the dependencies in `package.json`.
- Verify that the templates list and categories matches `src/lib/templateConfig.js`.
- Verify that the ATS scoring explanation matches `src/lib/atsScoring.js`.
- Verify that the `.htaccess` configuration is identical to the current working `.htaccess` in the project.
