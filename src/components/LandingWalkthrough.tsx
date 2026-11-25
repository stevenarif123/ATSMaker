'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { TEMPLATE_CONFIGS } from '@/lib/templateConfig';
import { SAMPLE_RESUME_DATA, SAMPLE_JOB_DESCRIPTION } from '@/lib/sampleResume';
import { calculateATSScore } from '@/lib/atsScoring';

const WALKTHROUGH_ITEMS = [
  {
    id: 'ats',
    title: 'Score your resume against any job description',
    summary:
      'Paste a target role description to inspect keyword overlap, quantified bullet coverage, and missing terms directly inside the editor.',
  },
  {
    id: 'templates',
    title: 'Switch across 14 layouts without retyping',
    summary:
      'Compare single-column, two-column, and sidebar templates live on paper. Your experience, skills, and custom sections stay intact.',
  },
  {
    id: 'export',
    title: 'Export selectable PDF and editable Word DOCX',
    summary:
      'Download text-selectable PDF files built for recruiter parsing, editable .docx documents for agencies, or portable JSON backups.',
  },
  {
    id: 'privacy',
    title: 'Keep career data in your browser, even offline',
    summary:
      'No signup forms, no cloud resume storage, and full PWA offline support. Manage tailored resume versions locally on your device.',
  },
];

type TemplateId = keyof typeof TEMPLATE_CONFIGS;

const PREVIEW_LAYOUT_IDS: TemplateId[] = [
  'classic',
  'modern',
  'professional',
  'orangeCompact',
  'tealSidebar',
  'minimal',
];

export default function LandingWalkthrough() {
  const [activeId, setActiveId] = useState<string>('ats');

  const sampleATS = useMemo(() => {
    return calculateATSScore(SAMPLE_RESUME_DATA, SAMPLE_JOB_DESCRIPTION);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left Interactive List */}
      <div className="lg:col-span-5 border-t border-[#E2E5EA]">
        {WALKTHROUGH_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <div key={item.id} className="border-b border-[#E2E5EA]">
              <button
                type="button"
                onClick={() => setActiveId(item.id)}
                aria-expanded={isActive}
                className="w-full text-left py-5 flex items-start justify-between gap-4 group min-h-[44px]"
              >
                <span
                  className={`text-base sm:text-lg font-semibold transition-colors ${
                    isActive
                      ? 'text-[#C6411E]'
                      : 'text-[#14171F] group-hover:text-[#C6411E]'
                  }`}
                >
                  {item.title}
                </span>
                <span
                  className={`mt-1 text-sm font-medium flex-shrink-0 ${
                    isActive ? 'text-[#C6411E]' : 'text-[#4B5563]'
                  }`}
                  aria-hidden="true"
                >
                  {isActive ? '−' : '+'}
                </span>
              </button>
              {isActive && (
                <p className="pb-5 text-sm text-[#4B5563] leading-relaxed max-w-[52ch] animate-fade-in">
                  {item.summary}
                </p>
              )}
            </div>
          );
        })}

        <div className="mt-7">
          <Link href="/builder" className="btn btn-primary btn-lg">
            Start Building Resume
          </Link>
        </div>
      </div>

      {/* Right Contextual Visual Panel (Flat, Hairline-Separated) */}
      <div className="lg:col-span-7 bg-[#F6F7F9] border border-[#E2E5EA] rounded-xl p-6 sm:p-8">
        {activeId === 'ats' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#E2E5EA]">
              <div>
                <h3 className="text-lg font-semibold text-[#14171F]">
                  Live ATS Readiness Audit
                </h3>
                <p className="text-sm text-[#4B5563] mt-0.5">
                  Computed against a Frontend Engineer description
                </p>
              </div>
              <div className="text-2xl font-bold text-[#157347] tabular-nums-ui">
                {sampleATS.overallScore}/100
              </div>
            </div>

            <div className="space-y-3.5">
              {Object.entries(sampleATS.categories).map(([key, category]) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#14171F]">
                    <span>{category.label}</span>
                    <span className="tabular-nums-ui text-[#4B5563]">
                      {category.score}/{category.maxScore}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#E2E5EA] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#157347]"
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E2E5EA]">
              <p className="text-xs font-semibold text-[#14171F] mb-2.5">
                Matched keywords ({sampleATS.keywordAnalysis.matchedKeywords.length} of{' '}
                {sampleATS.keywordAnalysis.jobKeywords.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {sampleATS.keywordAnalysis.matchedKeywords.slice(0, 8).map((kw) => (
                  <span
                    key={kw}
                    className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#ECFDF3] text-[#157347] border border-[#B7E4C7]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeId === 'templates' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E2E5EA]">
              <div>
                <h3 className="text-lg font-semibold text-[#14171F]">
                  14 ATS-Compatible Layouts
                </h3>
                <p className="text-sm text-[#4B5563] mt-0.5">
                  Single-column, two-column, and sidebar presets across 5 categories
                </p>
              </div>
              <Link
                href="/builder"
                className="text-xs font-semibold text-[#9A2F13] hover:text-[#C6411E] underline"
              >
                Open Template Picker
              </Link>
            </div>

            <div className="divide-y divide-[#E2E5EA]">
              {PREVIEW_LAYOUT_IDS.map((id) => {
                const tpl = TEMPLATE_CONFIGS[id];
                return (
                  <Link
                    key={id}
                    href={`/builder?template=${id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-white/70 px-2 -mx-2 rounded-md transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: tpl.accentColor }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <span className="text-sm font-semibold text-[#14171F]">
                          {tpl.name}
                        </span>
                        <span className="text-xs text-[#4B5563] ml-2">
                          {tpl.category} · {tpl.layout.replace('-', ' ')}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#9A2F13] flex-shrink-0">
                      Open
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {activeId === 'export' && (
          <div className="space-y-5 animate-fade-in">
            <div className="pb-4 border-b border-[#E2E5EA]">
              <h3 className="text-lg font-semibold text-[#14171F]">
                Clean Export Formats Built Locally
              </h3>
              <p className="text-sm text-[#4B5563] mt-0.5">
                Generated on your device without server round-trips or watermarks
              </p>
            </div>

            <div className="divide-y divide-[#E2E5EA]">
              <div className="py-4 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#14171F]">
                    PDF (.pdf) via jsPDF
                  </p>
                  <p className="text-xs text-[#4B5563] mt-0.5">
                    Native selectable text and clickable links, never flat page screenshots.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#157347] bg-[#ECFDF3] border border-[#B7E4C7] px-2.5 py-1 rounded-md self-start sm:self-center">
                  ATS Ready
                </span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#14171F]">
                    Microsoft Word (.docx)
                  </p>
                  <p className="text-xs text-[#4B5563] mt-0.5">
                    Structured paragraphs and headings editable in Word, LibreOffice, or Docs.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#14171F] bg-white border border-[#E2E5EA] px-2.5 py-1 rounded-md self-start sm:self-center">
                  Editable
                </span>
              </div>
              <div className="py-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#14171F]">
                    Portable Backup (.json)
                  </p>
                  <p className="text-xs text-[#4B5563] mt-0.5">
                    Export and re-import resume versions or cover letters across devices anytime.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#14171F] bg-white border border-[#E2E5EA] px-2.5 py-1 rounded-md self-start sm:self-center">
                  Portable
                </span>
              </div>
            </div>
          </div>
        )}

        {activeId === 'privacy' && (
          <div className="space-y-5 animate-fade-in">
            <div className="pb-4 border-b border-[#E2E5EA]">
              <h3 className="text-lg font-semibold text-[#14171F]">
                Local-First Architecture
              </h3>
              <p className="text-sm text-[#4B5563] mt-0.5">
                Every resume edit, ATS calculation, and file export happens inside your browser
              </p>
            </div>

            <div className="divide-y divide-[#E2E5EA]">
              <div className="py-3.5 first:pt-0">
                <p className="text-sm font-semibold text-[#14171F]">
                  Edit directly in browser
                </p>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  Open the builder immediately without registration or email walls.
                </p>
              </div>
              <div className="py-3.5">
                <p className="text-sm font-semibold text-[#14171F]">
                  Saved in localStorage and offline PWA
                </p>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  Multiple versions persist privately on your device and remain available without an internet connection.
                </p>
              </div>
              <div className="py-3.5 last:pb-0">
                <p className="text-sm font-semibold text-[#14171F]">
                  Export PDF, DOCX, or JSON anytime
                </p>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  Download print-ready documents or portable JSON backups straight to your machine.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
