'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import ResumePreview from './ResumePreview';
import { TEMPLATE_CONFIGS } from '@/lib/templateConfig';
import { SAMPLE_RESUME_DATA, SAMPLE_JOB_DESCRIPTION } from '@/lib/sampleResume';
import { calculateATSScore } from '@/lib/atsScoring';

type TemplateId = keyof typeof TEMPLATE_CONFIGS;

const FEATURED_TEMPLATE_IDS: TemplateId[] = [
  'classic',
  'modern',
  'tealSidebar',
  'indigoModern',
  'minimal',
  'amberCompact',
];

const LAYOUT_LABELS: Record<string, string> = {
  'single-column': 'Single column',
  sidebar: 'Sidebar layout',
  'two-column': 'Two columns',
};

export default function LandingShowcase() {
  const [activeTemplateId, setActiveTemplateId] = useState<TemplateId>('classic');

  const activeTemplate = TEMPLATE_CONFIGS[activeTemplateId] || TEMPLATE_CONFIGS.classic;

  const sampleScore = useMemo(() => {
    return calculateATSScore(
      { ...SAMPLE_RESUME_DATA, template: activeTemplateId },
      SAMPLE_JOB_DESCRIPTION
    ).overallScore;
  }, [activeTemplateId]);

  return (
    <div className="mt-10 rounded-xl border border-[#E2E5EA] bg-white overflow-hidden shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      {/* Studio Top Bar */}
      <div className="bg-[#16181D] text-white px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2E37]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-medium text-[#C7CDD6] px-2.5 py-1 rounded bg-[#232730]">
            Sample Preview
          </span>
          <span className="text-sm font-medium text-white truncate">
            {activeTemplate.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#E5E7EB] px-2.5 py-1 rounded bg-[#232730] tabular-nums-ui">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            <span>ATS Score {sampleScore}/100</span>
          </div>
          <Link
            href={`/builder?template=${activeTemplateId}`}
            className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-white bg-[#C6411E] hover:bg-[#A93516] rounded-lg transition-colors"
          >
            Use this template
          </Link>
        </div>
      </div>

      {/* Interactive Workspace Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Template Rail */}
        <div className="lg:col-span-4 bg-[#F6F7F9] border-b lg:border-b-0 lg:border-r border-[#E2E5EA] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-3">
              Switch layout live
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              {FEATURED_TEMPLATE_IDS.map((id) => {
                const tpl = TEMPLATE_CONFIGS[id];
                const isSelected = activeTemplateId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTemplateId(id)}
                    aria-pressed={isSelected}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 min-h-[44px] ${
                      isSelected
                        ? 'bg-[#FDF2EE] border-[#C6411E] text-[#14171F]'
                        : 'bg-white border-[#E2E5EA] text-[#14171F] hover:border-[#9CA3AF]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: tpl.accentColor }}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium truncate">{tpl.name}</span>
                    </div>
                    <span className="hidden lg:inline text-xs text-[#4B5563] flex-shrink-0">
                      {LAYOUT_LABELS[tpl.layout] || 'Single column'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E5EA] flex items-center justify-between gap-2 text-xs text-[#4B5563]">
            <span>14 templates ready in editor</span>
            <Link
              href="/builder"
              className="font-semibold text-[#9A2F13] hover:text-[#C6411E] underline"
            >
              Browse all
            </Link>
          </div>
        </div>

        {/* Drafting Desk Live Sheet */}
        <div className="lg:col-span-8 bg-[#E8EBEF] p-3 sm:p-6 flex justify-center overflow-hidden">
          <div
            className="w-[300px] sm:w-[460px] lg:w-[520px] h-[360px] sm:h-[440px] lg:h-[470px] overflow-hidden bg-white border border-[#D1D5DB] pointer-events-none select-none"
            aria-hidden="true"
          >
            <div className="w-[816px] origin-top-left scale-[0.367] sm:scale-[0.563] lg:scale-[0.637]">
              <ResumePreview
                id="landing-sample-preview"
                data={SAMPLE_RESUME_DATA}
                template={activeTemplateId}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
