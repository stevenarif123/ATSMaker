'use client';

import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useResumeStore } from '../../../store/resumeStore';
import { useCoverLetterStore } from '../../../store/coverLetterStore';
import { exportCoverLetterToPDF, exportToJSON } from '../../../lib/pdfExport';
import { exportCoverLetterToDOCX } from '../../../lib/docxExport';
import CoverLetterPreview, { COVER_LETTER_TEMPLATES } from '../../../components/CoverLetterPreview';
import OfflineIndicator from '../../../components/OfflineIndicator';
import CoverLetterForm from '../../../components/sections/CoverLetterForm';
import ConfirmModal from '../../../components/ui/ConfirmModal';
import Toast from '../../../components/ui/Toast';

const emptySubscribe = () => () => {};
const subscribeOnline = (callback) => {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
};

function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="flex-shrink-0">
      <rect width="28" height="28" rx="6" fill="#232730" />
      <path d="M8 9H17M8 14H20M8 19H15" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <rect x="19" y="7" width="3" height="3" rx="0.75" fill="#C6411E" />
    </svg>
  );
}

export default function CoverLetterBuilder() {
  const [isExporting, setIsExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(58);
  const [mobileView, setMobileView] = useState('editor');
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isOffline = useSyncExternalStore(subscribeOnline, () => !navigator.onLine, () => false);

  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const versions = useResumeStore((s) => s.versions);

  const coverLetters = useCoverLetterStore((s) => s.coverLetters);
  const activeCoverLetterId = useCoverLetterStore((s) => s.activeCoverLetterId);
  const addCoverLetter = useCoverLetterStore((s) => s.addCoverLetter);
  const duplicateCoverLetter = useCoverLetterStore((s) => s.duplicateCoverLetter);
  const updateCoverLetter = useCoverLetterStore((s) => s.updateCoverLetter);
  const deleteCoverLetter = useCoverLetterStore((s) => s.deleteCoverLetter);
  const setActiveCoverLetter = useCoverLetterStore((s) => s.setActiveCoverLetter);
  const importCoverLetters = useCoverLetterStore((s) => s.importCoverLetters);
  const exportCoverLetters = useCoverLetterStore((s) => s.exportCoverLetters);

  const activeResume = versions?.[activeResumeId] || Object.values(versions || {})[0];
  const personalInfo = activeResume?.personalInfo || {};

  const activeCoverLetter = isHydrated
    ? coverLetters.find((cl) => cl.id === activeCoverLetterId) || null
    : null;
  const selectedTemplate = activeCoverLetter?.templateId || 'formal';

  const linkedResume =
    (activeCoverLetter?.associatedResumeId && versions?.[activeCoverLetter.associatedResumeId]) ||
    activeResume;
  const effectivePersonalInfo = linkedResume?.personalInfo || personalInfo;

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showExportMenu && !event.target.closest('.export-dropdown-container')) {
        setShowExportMenu(false);
      }
      if (showFileMenu && !event.target.closest('.file-menu-container')) {
        setShowFileMenu(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowExportMenu(false);
        setShowFileMenu(false);
        setShowImportDialog(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showExportMenu, showFileMenu]);

  const handleCreateCoverLetter = () => {
    const newCoverLetter = {
      recipientName: '',
      company: '',
      date: new Date().toISOString().split('T')[0],
      salutation: 'Dear Hiring Manager',
      bodyParagraphs: [{ text: '' }, { text: '' }, { text: '' }],
      closing: 'Sincerely',
      signature: personalInfo.fullName || '',
      associatedResumeId: activeResumeId || '',
      templateId: 'formal',
    };
    addCoverLetter(newCoverLetter);
    showToast('info', 'Created new cover letter.');
  };

  const handleImportFromResume = () => {
    if (!activeCoverLetter) return;

    if (!activeResume || !personalInfo.fullName) {
      showToast('warning', 'No resume contact details found. Fill in Personal Info first.');
      return;
    }

    updateCoverLetter(activeCoverLetter.id, {
      signature: personalInfo.fullName || activeCoverLetter.signature,
      associatedResumeId: activeResumeId || '',
    });

    showToast('success', 'Resume contact details imported.');
  };

  const handleExportPDF = async () => {
    if (!activeCoverLetter) return;
    setIsExporting(true);
    try {
      const filename = `${activeCoverLetter.company || 'cover-letter'}.pdf`;
      await exportCoverLetterToPDF(filename, activeCoverLetter, effectivePersonalInfo);
      showToast('success', 'Cover letter PDF downloaded.');
    } catch (error) {
      console.error('Cover letter PDF export failed:', error);
      showToast('error', 'Failed to export cover letter PDF.');
    } finally {
      setIsExporting(false);
      setShowExportMenu(false);
    }
  };

  const handleExportDOCX = async () => {
    if (!activeCoverLetter) return;
    setIsExporting(true);
    try {
      const filename = `${activeCoverLetter.company || 'cover-letter'}.docx`;
      await exportCoverLetterToDOCX(filename, activeCoverLetter, effectivePersonalInfo);
      showToast('success', 'Cover letter DOCX downloaded.');
    } catch (error) {
      console.error('Cover letter DOCX export failed:', error);
      showToast('error', 'Failed to export cover letter DOCX.');
    } finally {
      setIsExporting(false);
      setShowExportMenu(false);
    }
  };

  const handleExportJSON = () => {
    try {
      exportToJSON(
        exportCoverLetters(),
        `${activeCoverLetter?.company || 'cover-letter'}.json`
      );
      showToast('success', 'JSON backup saved.');
    } catch (error) {
      console.error('JSON export failed:', error);
      showToast('error', 'Failed to export JSON backup.');
    }
  };

  const handleImportJSON = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const imported = importCoverLetters(data);
        if (!imported) {
          throw new Error('Missing coverLetters array');
        }
        setShowImportDialog(false);
        showToast('success', 'Cover letters imported.');
      } catch (error) {
        console.error('Import failed:', error);
        showToast('error', 'Invalid JSON file. Please upload a valid cover letter backup.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleTemplateSelect = (templateId) => {
    if (activeCoverLetter) {
      updateCoverLetter(activeCoverLetter.id, { templateId });
    }
  };

  const handleFitZoom = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setPreviewZoom(40);
    } else {
      setPreviewZoom(58);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#14171F] flex flex-col">
      <OfflineIndicator isOffline={isOffline} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Studio Ink Topbar */}
      <header className="bg-[#16181D] text-white border-b border-[#2A2E37] sticky top-0 z-40 overflow-visible">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 hover:opacity-90 transition-opacity flex-shrink-0"
              aria-label="ATS Maker Home"
            >
              <BrandMark />
              <span className="font-semibold text-sm text-white hidden sm:inline">ATS Maker</span>
            </Link>

            <div className="h-5 w-px bg-[#2A2E37] hidden sm:block" aria-hidden="true" />

            <nav
              className="hidden md:flex items-center bg-[#232730] p-0.5 rounded-lg border border-[#2F3440]"
              aria-label="Studio workspace"
            >
              <Link
                href="/builder"
                className="px-2.5 py-1 text-xs font-medium rounded-md text-[#C7CDD6] hover:text-white transition-colors"
              >
                Resume
              </Link>
              <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-white text-[#14171F]">
                Cover Letter
              </span>
            </nav>

            {isHydrated && activeCoverLetter && (
              <span className="hidden lg:inline-block text-xs text-[#C7CDD6] truncate max-w-[200px]">
                {activeCoverLetter.company || 'Untitled Letter'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <Link
              href="/builder"
              className="md:hidden px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#C7CDD6] hover:text-white hover:bg-[#232730] transition-colors"
            >
              Resume
            </Link>

            {/* File / Actions Menu */}
            <div className="relative file-menu-container">
              <button
                type="button"
                onClick={() => setShowFileMenu((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#232730] hover:bg-[#2C313C] border border-[#2F3440] text-xs font-medium text-white transition-colors min-h-[36px]"
                aria-expanded={showFileMenu}
                aria-haspopup="menu"
                aria-label="Cover letter file options"
              >
                <span>File</span>
                <svg className="w-3.5 h-3.5 text-[#C7CDD6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showFileMenu && (
                <div
                  className="popover-surface absolute right-0 top-full mt-2 w-56 rounded-xl py-1.5 z-50 animate-slide-up text-[#14171F]"
                  role="menu"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowFileMenu(false);
                      handleCreateCoverLetter();
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    New Cover Letter
                  </button>
                  {activeCoverLetter && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          duplicateCoverLetter(activeCoverLetter.id);
                          setShowFileMenu(false);
                          showToast('info', 'Cover letter duplicated.');
                        }}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                        role="menuitem"
                      >
                        Duplicate Letter
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowFileMenu(false);
                          handleImportFromResume();
                        }}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                        role="menuitem"
                      >
                        Import Contact from Resume
                      </button>
                    </>
                  )}

                  <div className="my-1.5 border-t border-[#E2E5EA]" />

                  <button
                    type="button"
                    onClick={() => {
                      setShowFileMenu(false);
                      setShowImportDialog(true);
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    Import JSON Backup
                  </button>
                  {activeCoverLetter && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowFileMenu(false);
                        handleExportJSON();
                      }}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                      role="menuitem"
                    >
                      Save JSON Backup
                    </button>
                  )}

                  {activeCoverLetter && (
                    <>
                      <div className="my-1.5 border-t border-[#E2E5EA]" />
                      <button
                        type="button"
                        onClick={() => {
                          setShowFileMenu(false);
                          setShowDeleteConfirm(true);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                        role="menuitem"
                      >
                        Delete Current Letter
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {activeCoverLetter && (
              <div className="relative export-dropdown-container">
                <div className="flex">
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    disabled={isExporting}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white bg-[#C6411E] hover:bg-[#A93516] rounded-l-lg transition-colors min-h-[36px] disabled:opacity-50"
                    aria-label="Export cover letter PDF"
                  >
                    {isExporting ? (
                      <>
                        <span className="spinner spinner-sm" />
                        <span className="hidden sm:inline">Exporting...</span>
                      </>
                    ) : (
                      <span>Export PDF</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowExportMenu((prev) => !prev)}
                    disabled={isExporting}
                    className="inline-flex items-center px-2 py-1.5 text-white bg-[#C6411E] hover:bg-[#A93516] rounded-r-lg border-l border-[#A93516] transition-colors min-h-[36px] disabled:opacity-50"
                    aria-expanded={showExportMenu}
                    aria-haspopup="menu"
                    aria-label="More export formats"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {showExportMenu && (
                  <div
                    className="popover-surface absolute right-0 top-full mt-2 min-w-[190px] rounded-xl py-1.5 z-50 animate-slide-up text-[#14171F]"
                    role="menu"
                  >
                    <button
                      type="button"
                      onClick={handleExportPDF}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                      role="menuitem"
                    >
                      Export PDF (.pdf)
                    </button>
                    <button
                      type="button"
                      onClick={handleExportDOCX}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                      role="menuitem"
                    >
                      Export Word (.docx)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Edit / Preview Switcher */}
      <div className="lg:hidden bg-white border-b border-[#E2E5EA] px-4 py-2">
        <div className="grid grid-cols-2 gap-1 bg-[#F6F7F9] p-1 rounded-lg border border-[#E2E5EA]">
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`py-2 px-3 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              mobileView === 'editor' ? 'bg-white text-[#14171F] shadow-xs' : 'text-[#4B5563]'
            }`}
          >
            Edit Letter
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`py-2 px-3 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              mobileView === 'preview' ? 'bg-white text-[#14171F] shadow-xs' : 'text-[#4B5563]'
            }`}
          >
            Live Paper
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-57px)]">
        {/* Left White Editor Canvas */}
        <main
          className={`flex-1 min-w-0 bg-white ${
            mobileView === 'editor' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="max-w-2xl mx-auto px-5 sm:px-8 py-6 sm:py-8">
            {!isHydrated || coverLetters.length === 0 ? (
              <div className="empty-state">
                <svg className="empty-state-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <h2 className="empty-state-title">No Cover Letters Yet</h2>
                <p className="empty-state-description">
                  Draft a cover letter linked directly to any saved resume version.
                </p>
                <button type="button" onClick={handleCreateCoverLetter} className="btn btn-primary btn-sm">
                  Create Cover Letter
                </button>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E2E5EA] mb-6">
                  <div>
                    <h1 className="text-lg font-semibold text-[#14171F]">Cover Letter Studio</h1>
                    <p className="text-sm text-[#4B5563] mt-0.5">
                      Write, switch formats, and keep contact headers synced with your resume
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleImportFromResume}
                      className="btn btn-outline btn-sm"
                    >
                      Pull Resume Contact
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateCoverLetter}
                      className="btn btn-dark btn-sm"
                    >
                      + New Letter
                    </button>
                  </div>
                </div>

                <div className="mb-6 form-group">
                  <label htmlFor="cover-letter-select" className="form-label">
                    Active Cover Letter
                  </label>
                  <select
                    id="cover-letter-select"
                    value={activeCoverLetterId || ''}
                    onChange={(e) => setActiveCoverLetter(e.target.value)}
                    className="form-select w-full"
                  >
                    <option value="">Select a cover letter</option>
                    {coverLetters.map((cl) => (
                      <option key={cl.id} value={cl.id}>
                        {cl.company || 'Untitled Company'} ({cl.recipientName || 'Hiring Manager'})
                      </option>
                    ))}
                  </select>
                </div>

                {activeCoverLetter && <CoverLetterForm key={activeCoverLetterId} />}
              </div>
            )}
          </div>
        </main>

        {/* Right Drafting Desk Preview */}
        <section
          className={`lg:w-[46%] bg-[#E8EBEF] lg:border-l border-[#E2E5EA] flex-col flex-shrink-0 ${
            mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
          aria-label="Cover letter preview"
        >
          {/* Preview Utility Bar */}
          <div className="bg-white border-b border-[#E2E5EA] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 sticky top-[56px] z-30">
            {/* Template Switcher */}
            <div className="flex items-center bg-[#F6F7F9] p-1 rounded-lg border border-[#E2E5EA]" role="group" aria-label="Cover letter format">
              {COVER_LETTER_TEMPLATES.map((tpl) => {
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleTemplateSelect(tpl.id)}
                    aria-pressed={isSelected}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      isSelected
                        ? 'bg-white text-[#14171F] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#14171F]'
                    }`}
                  >
                    {tpl.name}
                  </button>
                );
              })}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-1 py-0.5 ml-auto">
              <button
                type="button"
                onClick={() => setPreviewZoom(Math.max(30, previewZoom - 8))}
                className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center text-[#4B5563] hover:text-[#14171F] disabled:opacity-40"
                disabled={previewZoom <= 30}
                title="Zoom out"
                aria-label="Zoom out preview"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <span className="text-xs font-medium text-[#14171F] w-10 text-center tabular-nums-ui">
                {previewZoom}%
              </span>
              <button
                type="button"
                onClick={() => setPreviewZoom(Math.min(100, previewZoom + 8))}
                className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center text-[#4B5563] hover:text-[#14171F] disabled:opacity-40"
                disabled={previewZoom >= 100}
                title="Zoom in"
                aria-label="Zoom in preview"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleFitZoom}
                className="px-2 min-h-[32px] inline-flex items-center justify-center text-xs font-medium text-[#4B5563] hover:text-[#14171F]"
                title="Reset zoom"
              >
                Fit
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 sm:p-6 overflow-auto custom-scrollbar">
            <div className="w-full overflow-x-auto">
              <div
                className="paper-sheet mx-auto"
                style={{ width: '816px', zoom: previewZoom / 100 }}
              >
                <CoverLetterPreview id="cover-letter-preview" template={selectedTemplate} />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Import JSON Dialog */}
      {showImportDialog && (
        <div
          className="modal-overlay"
          onClick={() => setShowImportDialog(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cl-import-title"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="cl-import-title" className="text-base font-semibold text-[#14171F]">
                Import Cover Letter Backup
              </h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-[#4B5563] mb-4">
                Select a previously exported JSON file to restore your cover letters.
              </p>
              <label htmlFor="cl-import-file" className="sr-only">
                Upload JSON file
              </label>
              <input
                id="cl-import-file"
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="file-input w-full"
              />
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setShowImportDialog(false)}
                className="btn btn-outline btn-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete Cover Letter"
        message="Are you sure you want to delete this cover letter? This cannot be undone."
        onConfirm={() => {
          if (activeCoverLetterId) {
            deleteCoverLetter(activeCoverLetterId);
            showToast('info', 'Cover letter deleted.');
          }
          setShowDeleteConfirm(false);
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
