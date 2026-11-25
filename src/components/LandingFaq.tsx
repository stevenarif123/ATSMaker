'use client';

import { useState } from 'react';

const FAQ_ITEMS = [
  {
    q: 'Does my resume data get uploaded to any server?',
    a: 'No. All resume and cover letter content is saved only in your browser localStorage. ATS scoring, PDF generation, and Word DOCX export run directly on your device.',
  },
  {
    q: 'Why does ATS Maker export selectable-text PDFs instead of image screenshots?',
    a: 'Applicant Tracking Systems extract plain text from uploaded PDFs. Screenshot-based PDFs hide your words inside pixels. ATS Maker uses jsPDF to write real text layers, headings, and clickable links.',
  },
  {
    q: 'Can I keep tailored versions of my resume for different roles?',
    a: 'Yes. Open the Versions manager in the top bar to create blank versions, duplicate an existing resume, rename versions by target role, and switch between them at any time.',
  },
  {
    q: 'How do I back up my work or move to another computer?',
    a: 'Use Save JSON Backup inside the File menu on either the Resume Builder or Cover Letter Studio. You can import that .json file into ATS Maker on any browser to restore your data.',
  },
  {
    q: 'Is ATS Maker free to use, and where is the source code?',
    a: 'Yes. Every layout, ATS check, and export format is free with zero accounts or watermarks under the open-source MIT license on GitHub.',
  },
];

export default function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      <div className="lg:col-span-4">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14171F] tracking-[-0.02em]">
          Frequently asked questions
        </h2>
        <p className="text-sm sm:text-base text-[#4B5563] mt-3 leading-relaxed max-w-[40ch]">
          Clear answers on how local storage, ATS text export, and versioning work.
        </p>
        <div className="mt-5">
          <a
            href="https://github.com/stevenarif123/ATSMaker/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-[#9A2F13] hover:text-[#C6411E] underline"
          >
            Ask a question or report an issue on GitHub
          </a>
        </div>
      </div>

      <div className="lg:col-span-8 border-t border-[#E2E5EA]">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="border-b border-[#E2E5EA]">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full text-left py-5 flex items-center justify-between gap-4 min-h-[48px] group"
              >
                <span className="text-base font-semibold text-[#14171F] group-hover:text-[#C6411E] transition-colors">
                  {item.q}
                </span>
                <span
                  className="text-base font-medium text-[#4B5563] flex-shrink-0"
                  aria-hidden="true"
                >
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen && (
                <p className="pb-5 text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-[65ch] animate-fade-in">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
