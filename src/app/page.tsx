'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Home() {
  const router = useRouter()

  return (
    <main className="min-h-screen bg-slate-50 relative overflow-hidden bg-grid-pattern">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/10 blur-[130px] rounded-full pointer-events-none -z-10 animate-pulse-soft"></div>
      <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-violet-400/10 blur-[120px] rounded-full pointer-events-none -z-10"></div>

      {/* Header */}
      <header className="container-center py-6 relative z-10">
        <nav className="flex items-center justify-between border-b border-slate-200/50 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-950">ATS Maker</span>
          </div>
          <div className="flex items-center gap-4">
            <a 
              href="https://github.com/stevenarif123/ATSMaker" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-sm px-4 py-2 rounded-xl transition-all border border-transparent hover:border-slate-200/50"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
              <span>GitHub</span>
            </a>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container-center py-24 lg:py-36 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50/70 border border-blue-200/50 backdrop-blur-md rounded-full text-blue-700 text-xs font-semibold mb-8">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            100% Free & Open Source
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 mb-8 leading-tight">
            Build Your Perfect <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              ATS-Friendly Resume
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed font-normal">
            Create professional resumes that pass Applicant Tracking Systems. 
            Free, simple, and designed to help you land your dream job.
          </p>
          
          <div className="glass-card rounded-2xl p-6 max-w-md mx-auto mb-12 border border-slate-200/50 shadow-md">
            <div className="flex items-center gap-3.5 mb-4 text-left">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 text-sm">100% Open Source</h3>
                <p className="text-xs text-slate-500">Built transparently, free forever without subscriptions</p>
              </div>
            </div>
            <a 
              href="https://github.com/stevenarif123/ATSMaker" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-primary w-full group rounded-xl hover:scale-[1.01] transition-transform"
            >
              <span>Star on GitHub</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => router.push('/builder')}
              className="btn bg-blue-600 hover:bg-blue-700 text-white btn-lg group rounded-xl hover:scale-[1.02] transition-transform shadow-lg shadow-blue-500/10"
            >
              <span>Start Building Resume</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button 
              onClick={() => router.push('/cover-letter')}
              className="btn bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 btn-lg rounded-xl hover:scale-[1.02] transition-transform shadow-sm"
            >
              <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span>Cover Letter</span>
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container-center py-24 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Why Choose ATS Maker?</h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            Everything you need to create a professional resume that gets noticed by recruiters
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="glass-card hover-lift p-8 rounded-2xl border border-slate-200/40 text-center">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600 border border-blue-100/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">ATS Optimized</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Clean, fully parseable format that passes through Applicant Tracking Systems with maximum compatibility
            </p>
          </div>
          
          <div className="glass-card hover-lift p-8 rounded-2xl border border-slate-200/40 text-center">
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-600 border border-emerald-100/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Fast & Easy</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Intuitive builder interface with real-time web preview. Edit in blocks and export immediately
            </p>
          </div>
          
          <div className="glass-card hover-lift p-8 rounded-2xl border border-slate-200/40 text-center">
            <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-violet-600 border border-violet-100/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Export Formats</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Export to structured ATS-friendly PDF or print-ready editable Word DOCX files with one click
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container-center py-20 relative z-10">
        <div className="glass-card border border-slate-200/50 rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
            <div>
              <div className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">100%</div>
              <div className="text-sm font-semibold text-slate-600">Free to Use</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">ATS</div>
              <div className="text-sm font-semibold text-slate-600">Friendly Format</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">PDF</div>
              <div className="text-sm font-semibold text-slate-600">Export Ready</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">∞</div>
              <div className="text-sm font-semibold text-slate-600">Unlimited Resumes</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container-center py-16 relative z-10">
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-12 text-center relative overflow-hidden shadow-xl">
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none"></div>
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>
          <div className="max-w-2xl mx-auto relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to Build Your Resume?
            </h2>
            <p className="text-slate-300 mb-8 max-w-lg mx-auto text-sm leading-relaxed">
              Start creating your professional, ATS-friendly resume today. No signup required, completely free and open source.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => router.push('/builder')}
                className="btn bg-blue-600 hover:bg-blue-700 text-white btn-lg rounded-xl hover:scale-[1.02] transition-transform shadow-lg shadow-blue-500/20"
              >
                Start Building Now
              </button>
              <a 
                href="https://github.com/stevenarif123/ATSMaker" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn bg-white/10 text-white hover:bg-white/20 btn-lg rounded-xl border border-white/10 hover:scale-[1.02] transition-transform"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
                <span>GitHub Repository</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container-center py-12 border-t border-slate-200/50 relative z-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-slate-500">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-bold text-slate-800">ATS Maker</span>
          </div>
          <div className="flex items-center gap-6">
            <a 
              href="https://github.com/stevenarif123/ATSMaker" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-blue-600 transition-colors"
            >
              GitHub
            </a>
            <span>© 2026 ATS Maker. Free & Open Source under MIT.</span>
          </div>
        </div>
      </footer>
    </main>
  )
}