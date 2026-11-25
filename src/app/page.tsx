import Link from 'next/link';
import LandingShowcase from '@/components/LandingShowcase';
import LandingWalkthrough from '@/components/LandingWalkthrough';
import LandingFaq from '@/components/LandingFaq';

function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="flex-shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#16181D" />
      <path d="M8 9H17M8 14H20M8 19H15" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <rect x="19" y="7" width="3" height="3" rx="0.75" fill="#C6411E" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#14171F]">
      {/* Navigation */}
      <header className="border-b border-[#E2E5EA] bg-white sticky top-0 z-40">
        <div className="container-center py-3.5">
          <nav className="flex items-center justify-between gap-4" aria-label="Primary navigation">
            <Link href="/" className="flex items-center gap-2.5 min-h-[40px]">
              <BrandMark size={30} />
              <span className="text-base font-bold tracking-tight text-[#14171F]">
                ATS Maker
              </span>
            </Link>

            <div className="flex items-center gap-2 sm:gap-5">
              <Link
                href="/builder"
                className="hidden sm:inline-flex items-center text-sm font-medium text-[#4B5563] hover:text-[#14171F] py-2 px-1 transition-colors"
              >
                Resume Builder
              </Link>
              <Link
                href="/cover-letter"
                className="hidden sm:inline-flex items-center text-sm font-medium text-[#4B5563] hover:text-[#14171F] py-2 px-1 transition-colors"
              >
                Cover Letter
              </Link>
              <a
                href="https://github.com/stevenarif123/ATSMaker"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-[#4B5563] hover:text-[#14171F] py-2 px-2 transition-colors"
              >
                GitHub
              </a>
              <Link href="/builder" className="btn btn-dark btn-sm sm:px-4">
                Open Builder
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container-center pt-10 pb-16 lg:pt-14 lg:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display font-semibold tracking-[-0.025em] text-[2.25rem] sm:text-[3rem] lg:text-[3.35rem] leading-[1.1] text-[#14171F]">
              Build resumes that pass ATS without leaving your browser.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#4B5563] max-w-[58ch] mx-auto leading-relaxed">
              Write your resume, check keyword match against any job description, switch across 14 layouts, and export selectable PDF or Word DOCX files locally.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <Link href="/builder" className="btn btn-primary btn-lg">
                Open Resume Builder
              </Link>
              <Link href="/cover-letter" className="btn btn-outline btn-lg">
                Write a Cover Letter
              </Link>
            </div>
          </div>

          <LandingShowcase />
        </section>

        {/* Feature Walkthrough */}
        <section className="border-t border-[#E2E5EA] bg-white py-16 lg:py-24">
          <div className="container-center">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14171F] tracking-[-0.02em]">
                Built for how hiring teams actually read resumes
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] mt-3 leading-relaxed max-w-[58ch]">
                Inspect every check, layout option, and file export before you apply.
              </p>
            </div>

            <LandingWalkthrough />
          </div>
        </section>

        {/* Cover Letter Companion Band */}
        <section className="border-t border-[#E2E5EA] bg-[#F6F7F9] py-14 lg:py-20">
          <div className="container-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14171F] tracking-[-0.02em]">
                  Pair each application with a matching cover letter
                </h2>
                <p className="text-sm sm:text-base text-[#4B5563] mt-3 leading-relaxed max-w-[60ch]">
                  Open Cover Letter Studio to draft role-specific letters, link any saved resume version for instant contact headers, switch between Formal, Modern, and Minimal styles, and export PDF or DOCX.
                </p>
              </div>
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
                <Link href="/cover-letter" className="btn btn-dark btn-lg">
                  Open Cover Letter Studio
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-[#E2E5EA] bg-white py-16 lg:py-24">
          <div className="container-center">
            <LandingFaq />
          </div>
        </section>

        {/* Closing Anchor Band */}
        <section className="bg-[#16181D] text-white py-16">
          <div className="container-center">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-[-0.02em]">
                  Start your next application in minutes.
                </h2>
                <p className="text-sm sm:text-base text-[#C7CDD6] mt-2.5 max-w-[54ch] leading-relaxed">
                  Open the editor directly in your browser. Your resume content stays private on your device.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/builder" className="btn btn-primary btn-lg">
                  Start Resume
                </Link>
                <a
                  href="https://github.com/stevenarif123/ATSMaker"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-5 py-3 text-sm sm:text-base font-medium rounded-lg border border-[#3A404D] text-white hover:bg-[#232730] transition-colors min-h-[44px]"
                >
                  GitHub Repository
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2E5EA] bg-white py-8">
        <div className="container-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#4B5563]">
          <div className="flex items-center gap-2.5">
            <BrandMark size={24} />
            <span className="font-semibold text-[#14171F]">ATS Maker</span>
            <span>Open Source under MIT License</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/builder" className="hover:text-[#14171F] py-2 transition-colors">
              Resume Builder
            </Link>
            <Link href="/cover-letter" className="hover:text-[#14171F] py-2 transition-colors">
              Cover Letter
            </Link>
            <a
              href="https://github.com/stevenarif123/ATSMaker"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#14171F] py-2 transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
