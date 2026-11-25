'use client';

import { useState, useEffect, useMemo, useCallback, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { DndContext } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { useResumeStore } from '../../../store/resumeStore';
import { exportToPDF, exportToJSON } from '../../../lib/pdfExport';
import { exportToDOCX } from '../../../lib/docxExport';
import { calculateATSScore } from '../../../lib/atsScoring';
import { TEMPLATE_CONFIGS } from '../../../lib/templateConfig';
import { SAMPLE_RESUME_DATA, SAMPLE_JOB_DESCRIPTION } from '../../../lib/sampleResume';
import PersonalInfoSection from '../../../components/sections/PersonalInfoSection';
import ExperienceSection from '../../../components/sections/ExperienceSection';
import EducationSection from '../../../components/sections/EducationSection';
import SkillsSection from '../../../components/sections/SkillsSection';
import ProjectsSection from '../../../components/sections/ProjectsSection';
import CertificationsSection from '../../../components/sections/CertificationsSection';
import LanguagesSection from '../../../components/sections/LanguagesSection';
import LinksSection from '../../../components/sections/LinksSection';
import CustomSectionsSection from '../../../components/sections/CustomSectionsSection';
import ResumePreview from '../../../components/ResumePreview';
import OfflineIndicator from '../../../components/OfflineIndicator';
import TemplateSelector from '../../../components/TemplateSelector';
import VersionManager from '../../../components/versioning/VersionManager';
import ATSScorePanel from '../../../components/ATSScorePanel';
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

export default function Builder() {
  const [activeTab, setActiveTab] = useState('personal');
  const [rightPaneMode, setRightPaneMode] = useState('preview');
  const [mobileView, setMobileView] = useState('editor');
  const [isExporting, setIsExporting] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showVersionManager, setShowVersionManager] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(58);
  const [formRevision, setFormRevision] = useState(0);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const appliedQueryTemplateRef = useRef(false);

  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isOffline = useSyncExternalStore(subscribeOnline, () => !navigator.onLine, () => false);

  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const versions = useResumeStore((s) => s.versions);
  const setActiveResume = useResumeStore((s) => s.setActiveResume);
  const setJobDescription = useResumeStore((s) => s.setJobDescription);
  const createVersion = useResumeStore((s) => s.createVersion);
  const duplicateVersion = useResumeStore((s) => s.duplicateVersion);
  const importResume = useResumeStore((s) => s.importResume);
  const exportResume = useResumeStore((s) => s.exportResume);
  const reorderExperience = useResumeStore((s) => s.reorderExperience);
  const resetResume = useResumeStore((s) => s.resetResume);

  const activeResume = isHydrated ? versions[activeResumeId] || Object.values(versions || {})[0] : null;
  const activeVersionInfo = useMemo(
    () => ({
      id: activeResumeId,
      name: activeResume?.name || 'My Resume',
      updatedAt: activeResume?.updatedAt || new Date().toISOString(),
    }),
    [activeResumeId, activeResume?.name, activeResume?.updatedAt]
  );

  const selectedTemplate = activeResume?.template || 'classic';

  useEffect(() => {
    if (!isHydrated || appliedQueryTemplateRef.current) return;
    appliedQueryTemplateRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const paramTemplate = params.get('template');
    if (paramTemplate && TEMPLATE_CONFIGS[paramTemplate]) {
      setActiveResume({ template: paramTemplate });
    }
  }, [isHydrated, setActiveResume]);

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

  const atsScore = useMemo(() => {
    if (!isHydrated) return 0;
    const score = calculateATSScore(activeResume || {}, activeResume?.jobDescription || '');
    return score.overallScore;
  }, [isHydrated, activeResume]);

  const handleJobDescriptionChange = useCallback(
    (description) => {
      setJobDescription(description);
    },
    [setJobDescription]
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showExportDropdown && !event.target.closest('.export-dropdown-container')) {
        setShowExportDropdown(false);
      }
      if (showFileMenu && !event.target.closest('.file-menu-container')) {
        setShowFileMenu(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowExportDropdown(false);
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
  }, [showExportDropdown, showFileMenu]);

  const getResumeExportPayload = () => ({
    personalInfo: activeResume?.personalInfo || {},
    experience: activeResume?.experience || [],
    education: activeResume?.education || [],
    skills: activeResume?.skills || [],
    projects: activeResume?.projects || [],
    certifications: activeResume?.certifications || [],
    languages: activeResume?.languages || [],
    links: activeResume?.links || [],
    customSections: activeResume?.customSections || [],
    template: selectedTemplate,
  });

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const previewElement = document.getElementById('resume-preview');
      await exportToPDF(
        previewElement,
        `${activeResume?.personalInfo?.fullName || 'resume'}.pdf`,
        getResumeExportPayload()
      );
      showToast('success', 'PDF downloaded successfully.');
    } catch (error) {
      console.error('PDF export failed:', error);
      showToast('error', 'Failed to export PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportDOCX = async () => {
    setIsExporting(true);
    try {
      const previewElement = document.getElementById('resume-preview');
      await exportToDOCX(
        previewElement,
        `${activeResume?.personalInfo?.fullName || 'resume'}.docx`,
        getResumeExportPayload()
      );
      showToast('success', 'DOCX downloaded successfully.');
    } catch (error) {
      console.error('DOCX export failed:', error);
      showToast('error', 'Failed to export DOCX.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJSON = () => {
    try {
      exportToJSON(exportResume(), `${activeResume?.personalInfo?.fullName || 'resume'}.json`);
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
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid JSON structure');
        }
        importResume(data);
        setFormRevision((r) => r + 1);
        setShowImportDialog(false);
        showToast('success', 'Resume data imported.');
      } catch (error) {
        console.error('Import failed:', error);
        showToast('error', 'Invalid JSON file. Please upload a valid ATSMaker backup.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleLoadSample = () => {
    setActiveResume({
      ...SAMPLE_RESUME_DATA,
      jobDescription: SAMPLE_JOB_DESCRIPTION,
    });
    setFormRevision((r) => r + 1);
    setShowFileMenu(false);
    showToast('info', 'Sample resume loaded. Edit any field or clear anytime.');
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const experience = activeResume?.experience || [];
      const oldIndex = experience.findIndex((exp) => exp.id === active.id);
      const newIndex = experience.findIndex((exp) => exp.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderExperience(arrayMove(experience, oldIndex, newIndex));
      }
    }
  };

  const hasPersonalBasics = Boolean(
    activeResume?.personalInfo?.fullName?.trim() && activeResume?.personalInfo?.email?.trim()
  );

  const isResumeEmpty =
    isHydrated &&
    !activeResume?.personalInfo?.fullName?.trim() &&
    !(activeResume?.experience?.length > 0) &&
    !(activeResume?.education?.length > 0) &&
    !(activeResume?.skills?.length > 0);

  const tabs = useMemo(
    () => [
      {
        id: 'personal',
        label: 'Personal',
        count: null,
        completed: hasPersonalBasics,
      },
      {
        id: 'experience',
        label: 'Experience',
        count: activeResume?.experience?.length || 0,
        completed: (activeResume?.experience?.length || 0) > 0,
      },
      {
        id: 'education',
        label: 'Education',
        count: activeResume?.education?.length || 0,
        completed: (activeResume?.education?.length || 0) > 0,
      },
      {
        id: 'skills',
        label: 'Skills',
        count: activeResume?.skills?.length || 0,
        completed: (activeResume?.skills?.length || 0) >= 5,
      },
      {
        id: 'projects',
        label: 'Projects',
        count: activeResume?.projects?.length || 0,
        completed: (activeResume?.projects?.length || 0) > 0,
      },
      {
        id: 'certifications',
        label: 'Certifications',
        count: activeResume?.certifications?.length || 0,
        completed: (activeResume?.certifications?.length || 0) > 0,
      },
      {
        id: 'languages',
        label: 'Languages',
        count: activeResume?.languages?.length || 0,
        completed: (activeResume?.languages?.length || 0) > 0,
      },
      {
        id: 'links',
        label: 'Links',
        count: activeResume?.links?.length || 0,
        completed: (activeResume?.links?.length || 0) > 0,
      },
      {
        id: 'custom',
        label: 'Custom',
        count: activeResume?.customSections?.length || 0,
        completed: (activeResume?.customSections?.length || 0) > 0,
      },
    ],
    [activeResume, hasPersonalBasics]
  );

  const completedCount = tabs.filter((t) => t.completed).length;
  const activeTabIndex = tabs.findIndex((t) => t.id === activeTab);
  const prevTab = activeTabIndex > 0 ? tabs[activeTabIndex - 1] : null;
  const nextTab = activeTabIndex < tabs.length - 1 ? tabs[activeTabIndex + 1] : null;

  const scoreToneClass =
    atsScore >= 80
      ? 'bg-[#22C55E]'
      : atsScore >= 60
      ? 'bg-[#F59E0B]'
      : 'bg-[#EF4444]';

  const openATSCheck = () => {
    setRightPaneMode('ats');
    setMobileView('ats');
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
          {/* Left: Brand, Workspace Switcher, Version Selector */}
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

            {/* Workspace Mode Switcher */}
            <nav
              className="hidden md:flex items-center bg-[#232730] p-0.5 rounded-lg border border-[#2F3440]"
              aria-label="Studio workspace"
            >
              <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-white text-[#14171F]">
                Resume
              </span>
              <Link
                href="/cover-letter"
                className="px-2.5 py-1 text-xs font-medium rounded-md text-[#C7CDD6] hover:text-white transition-colors"
              >
                Cover Letter
              </Link>
            </nav>

            {/* Version Switcher Pill */}
            <button
              type="button"
              onClick={() => setShowVersionManager(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#232730] hover:bg-[#2C313C] border border-[#2F3440] text-xs font-medium text-white min-w-0 max-w-[140px] sm:max-w-[200px] transition-colors"
              title="Switch or manage resume versions"
            >
              <span className="truncate">{activeVersionInfo.name}</span>
              <svg className="w-3.5 h-3.5 text-[#C7CDD6] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* Right: ATS Status, Cover Letter (sm), File Menu, Primary Export */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                if (rightPaneMode === 'ats') {
                  setRightPaneMode('preview');
                } else {
                  setRightPaneMode('ats');
                }
                setMobileView('ats');
              }}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#232730] hover:bg-[#2C313C] border border-[#2F3440] text-xs font-medium text-white transition-colors tabular-nums-ui"
              title="Toggle ATS Score & Keyword Matcher"
            >
              <span className={`w-2 h-2 rounded-full ${scoreToneClass}`} aria-hidden="true" />
              <span>ATS {atsScore}/100</span>
            </button>

            <Link
              href="/cover-letter"
              className="md:hidden px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#C7CDD6] hover:text-white hover:bg-[#232730] transition-colors"
            >
              Letters
            </Link>

            {/* File / Options Dropdown */}
            <div className="relative file-menu-container">
              <button
                type="button"
                onClick={() => setShowFileMenu((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#232730] hover:bg-[#2C313C] border border-[#2F3440] text-xs font-medium text-white transition-colors min-h-[36px]"
                aria-expanded={showFileMenu}
                aria-haspopup="menu"
                aria-label="Resume file options"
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
                      createVersion();
                      setShowFileMenu(false);
                      showToast('info', 'Created new resume version.');
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    New Resume Version
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      duplicateVersion();
                      setShowFileMenu(false);
                      showToast('info', 'Duplicated current version.');
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    Duplicate Version
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFileMenu(false);
                      setShowVersionManager(true);
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    Manage Versions
                  </button>

                  <div className="my-1.5 border-t border-[#E2E5EA]" />

                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    Load Sample Resume
                  </button>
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

                  <div className="my-1.5 border-t border-[#E2E5EA]" />

                  <button
                    type="button"
                    onClick={() => {
                      setShowFileMenu(false);
                      setShowClearConfirm(true);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                    role="menuitem"
                  >
                    Clear Resume Data
                  </button>
                </div>
              )}
            </div>

            {/* Export Split Button */}
            <div className="relative export-dropdown-container">
              <div className="flex">
                <button
                  type="button"
                  onClick={handleExportPDF}
                  disabled={isExporting}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white bg-[#C6411E] hover:bg-[#A93516] rounded-l-lg transition-colors min-h-[36px] disabled:opacity-50"
                  aria-label="Export PDF"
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
                  onClick={() => setShowExportDropdown((prev) => !prev)}
                  disabled={isExporting}
                  className="inline-flex items-center px-2 py-1.5 text-white bg-[#C6411E] hover:bg-[#A93516] rounded-r-lg border-l border-[#A93516] transition-colors min-h-[36px] disabled:opacity-50"
                  aria-label="More export formats"
                  aria-expanded={showExportDropdown}
                  aria-haspopup="menu"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {showExportDropdown && (
                <div
                  className="popover-surface absolute right-0 top-full mt-2 min-w-[190px] rounded-xl py-1.5 z-50 animate-slide-up text-[#14171F]"
                  role="menu"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportDropdown(false);
                      handleExportPDF();
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    Export PDF (.pdf)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportDropdown(false);
                      handleExportDOCX();
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#F6F7F9] transition-colors"
                    role="menuitem"
                  >
                    Export Word (.docx)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="lg:hidden bg-white border-b border-[#E2E5EA] px-4 py-2">
        <div className="grid grid-cols-3 gap-1 bg-[#F6F7F9] p-1 rounded-lg border border-[#E2E5EA]">
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`py-2 px-3 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              mobileView === 'editor' ? 'bg-white text-[#14171F] shadow-xs' : 'text-[#4B5563]'
            }`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setRightPaneMode('preview');
              setMobileView('preview');
            }}
            className={`py-2 px-3 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              mobileView === 'preview' ? 'bg-white text-[#14171F] shadow-xs' : 'text-[#4B5563]'
            }`}
          >
            Preview
          </button>
          <button
            type="button"
            onClick={() => {
              setRightPaneMode('ats');
              setMobileView('ats');
            }}
            className={`py-2 px-3 rounded-md text-xs font-semibold min-h-[40px] transition-colors tabular-nums-ui ${
              mobileView === 'ats' ? 'bg-white text-[#14171F] shadow-xs' : 'text-[#4B5563]'
            }`}
          >
            ATS ({atsScore})
          </button>
        </div>
      </div>

      {/* Mobile Horizontal Section Stepper */}
      {mobileView === 'editor' && (
        <div className="lg:hidden bg-[#F6F7F9] border-b border-[#E2E5EA] px-4 py-2 overflow-x-auto custom-scrollbar">
          <div className="flex items-center gap-1.5 min-w-max" role="tablist" aria-label="Resume sections">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium min-h-[40px] border transition-colors ${
                    isSelected
                      ? 'bg-white border-[#C6411E] text-[#14171F] font-semibold'
                      : 'bg-white border-[#E2E5EA] text-[#4B5563]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isHydrated && tab.count !== null && tab.count > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#F6F7F9] text-[#14171F] text-xs tabular-nums-ui">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-Zone Studio Body */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-57px)]">
        {/* Left Section Navigator Rail (Desktop) */}
        <aside
          className="hidden lg:flex lg:flex-col w-52 xl:w-56 bg-[#F6F7F9] border-r border-[#E2E5EA] flex-shrink-0"
          aria-label="Resume section navigator"
        >
          <div className="px-4 py-4 border-b border-[#E2E5EA]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#14171F] mb-2">
              <span>Sections</span>
              <span className="tabular-nums-ui text-[#4B5563]">{completedCount}/9</span>
            </div>
            <div className="w-full h-1.5 bg-[#E2E5EA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C6411E] rounded-full transition-all duration-300"
                style={{ width: `${Math.round((completedCount / 9) * 100)}%` }}
              />
            </div>
          </div>

          <nav className="p-2.5 space-y-1 flex-1" role="tablist" aria-orientation="vertical">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left border ${
                    isSelected
                      ? 'bg-white border-[#E2E5EA] text-[#14171F] font-semibold'
                      : 'bg-transparent border-transparent text-[#4B5563] hover:bg-white/70 hover:text-[#14171F]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        isSelected
                          ? 'bg-[#C6411E]'
                          : tab.completed
                          ? 'bg-[#157347]'
                          : 'bg-[#D1D5DB]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{tab.label}</span>
                  </div>
                  {isHydrated && tab.count !== null && tab.count > 0 && (
                    <span className="text-xs font-medium text-[#4B5563] tabular-nums-ui">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-[#E2E5EA] space-y-2">
            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className="btn btn-outline btn-sm w-full"
            >
              + Custom Section
            </button>
            <p className="text-xs text-[#4B5563] text-center">
              Saved locally in browser
            </p>
          </div>
        </aside>

        {/* Center Focused Editor Pane */}
        <main
          className={`flex-1 min-w-0 bg-white flex flex-col justify-between ${
            mobileView === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="w-full max-w-2xl mx-auto px-5 sm:px-8 py-6 sm:py-8 flex-1">
            {isResumeEmpty && (
              <div className="mb-6 bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#14171F]">
                  Testing layouts or ATS scoring? Load synthetic sample data in one click.
                </p>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="btn btn-outline btn-sm flex-shrink-0"
                >
                  Load sample resume
                </button>
              </div>
            )}

            <div className="animate-fade-in">
              {activeTab === 'personal' && (
                <PersonalInfoSection
                  key={`${activeResumeId}-${formRevision}`}
                  data={activeResume?.personalInfo || {}}
                />
              )}
              {activeTab === 'experience' && (
                <DndContext onDragEnd={handleDragEnd}>
                  <SortableContext
                    items={(activeResume?.experience || []).map((exp) => exp.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <ExperienceSection experience={activeResume?.experience || []} />
                  </SortableContext>
                </DndContext>
              )}
              {activeTab === 'education' && (
                <EducationSection education={activeResume?.education || []} />
              )}
              {activeTab === 'skills' && (
                <SkillsSection skills={activeResume?.skills || []} />
              )}
              {activeTab === 'projects' && (
                <ProjectsSection projects={activeResume?.projects || []} />
              )}
              {activeTab === 'certifications' && (
                <CertificationsSection certifications={activeResume?.certifications || []} />
              )}
              {activeTab === 'languages' && (
                <LanguagesSection languages={activeResume?.languages || []} />
              )}
              {activeTab === 'links' && (
                <LinksSection links={activeResume?.links || []} />
              )}
              {activeTab === 'custom' && (
                <CustomSectionsSection customSections={activeResume?.customSections || []} />
              )}
            </div>
          </div>

          {/* Stepper Footer */}
          <div className="border-t border-[#E2E5EA] bg-white px-5 sm:px-8 py-3.5 sticky bottom-0 z-20">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
              <div>
                {prevTab ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab(prevTab.id)}
                    className="btn btn-outline btn-sm"
                  >
                    Previous: {prevTab.label}
                  </button>
                ) : (
                  <span className="text-xs text-[#4B5563]">Start of sections</span>
                )}
              </div>

              <span className="hidden sm:inline text-xs font-medium text-[#4B5563] tabular-nums-ui">
                Step {activeTabIndex + 1} of {tabs.length}
              </span>

              <div>
                {nextTab ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab(nextTab.id)}
                    className="btn btn-dark btn-sm"
                  >
                    Next: {nextTab.label}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openATSCheck}
                    className="btn btn-primary btn-sm"
                  >
                    Review ATS Score
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Right Live Paper & ATS Desk */}
        <section
          className={`lg:w-[45%] xl:w-[46%] bg-[#E8EBEF] lg:border-l border-[#E2E5EA] flex-col flex-shrink-0 ${
            mobileView === 'preview' || mobileView === 'ats' ? 'flex' : 'hidden lg:flex'
          }`}
          aria-label="Live preview and ATS checker"
        >
          {/* Desk Toolbar */}
          <div className="bg-white border-b border-[#E2E5EA] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 sticky top-[56px] z-30 overflow-visible">
            {/* Mode Switch */}
            <div className="flex items-center bg-[#F6F7F9] p-1 rounded-lg border border-[#E2E5EA]">
              <button
                type="button"
                onClick={() => {
                  setRightPaneMode('preview');
                  setMobileView('preview');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  rightPaneMode === 'preview'
                    ? 'bg-white text-[#14171F] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#14171F]'
                }`}
              >
                Live Paper
              </button>
              <button
                type="button"
                onClick={() => {
                  setRightPaneMode('ats');
                  setMobileView('ats');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors tabular-nums-ui ${
                  rightPaneMode === 'ats'
                    ? 'bg-white text-[#14171F] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#14171F]'
                }`}
              >
                ATS Check ({atsScore})
              </button>
            </div>

            {/* Right Contextual Tools */}
            {rightPaneMode === 'preview' && (
              <div className="flex items-center gap-2 ml-auto">
                <div className="flex items-center gap-1 bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-1 py-0.5">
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

                <TemplateSelector
                  selectedTemplate={selectedTemplate}
                  onSelectTemplate={(templateId) => setActiveResume({ template: templateId })}
                />
              </div>
            )}
          </div>

          {/* Desk Content */}
          <div className="flex-1 p-4 sm:p-6 overflow-auto custom-scrollbar">
            {rightPaneMode === 'preview' ? (
              <div className="w-full overflow-x-auto">
                <div
                  className="paper-sheet mx-auto"
                  style={{ width: '816px', zoom: previewZoom / 100 }}
                >
                  <ResumePreview id="resume-preview" data={activeResume || {}} template={selectedTemplate} />
                </div>
              </div>
            ) : (
              <div className="max-w-xl mx-auto">
                <ATSScorePanel
                  resume={activeResume || {}}
                  jobDescription={activeResume?.jobDescription || ''}
                  onJobDescriptionChange={handleJobDescriptionChange}
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Import Dialog */}
      {showImportDialog && (
        <div
          className="modal-overlay"
          onClick={() => setShowImportDialog(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="builder-import-title"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="builder-import-title" className="text-base font-semibold text-[#14171F]">
                Import Resume Backup
              </h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-[#4B5563] mb-4">
                Select a previously saved JSON file to load it into the active resume version.
              </p>
              <label htmlFor="builder-import-file" className="sr-only">
                Upload JSON file
              </label>
              <input
                id="builder-import-file"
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

      {/* Clear Data Confirmation */}
      <ConfirmModal
        isOpen={showClearConfirm}
        title="Clear Resume Data"
        message="Are you sure you want to clear all fields in the active resume version? This cannot be undone."
        confirmLabel="Clear Data"
        onConfirm={() => {
          resetResume();
          setFormRevision((r) => r + 1);
          setShowClearConfirm(false);
          showToast('info', 'Resume data cleared.');
        }}
        onCancel={() => setShowClearConfirm(false)}
      />

      {/* Version Manager Modal */}
      {showVersionManager && <VersionManager onClose={() => setShowVersionManager(false)} />}
    </div>
  );
}
