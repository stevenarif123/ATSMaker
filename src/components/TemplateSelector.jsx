'use client';

import { useState, useRef, useEffect } from 'react';
import { TEMPLATE_LIST, TEMPLATE_CATEGORIES } from '../lib/templateConfig';

function TemplateThumbnail({ template }) {
  const isCentered = template.headerStyle === 'centered';
  const accent = template.accentColor || '#2563eb';
  const sidebarBg = template.sidebarBg || '#f1f5f9';

  if (template.layout === 'sidebar') {
    return (
      <div className="w-11 h-14 rounded border border-[#E2E5EA] bg-white overflow-hidden flex flex-shrink-0">
        <div className="w-3.5 h-full p-1 flex flex-col gap-1" style={{ backgroundColor: sidebarBg }}>
          <div className="h-1.5 rounded-xs" style={{ backgroundColor: accent }} />
          <div className="h-0.5 bg-[#D1D5DB] rounded-xs w-full" />
          <div className="h-0.5 bg-[#D1D5DB] rounded-xs w-4/5" />
          <div className="h-0.5 bg-[#D1D5DB] rounded-xs w-full mt-1" />
        </div>
        <div className="flex-1 p-1 flex flex-col gap-1">
          <div className="h-1 w-2/3 rounded-xs" style={{ backgroundColor: accent }} />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-5/6" />
          <div className="h-1 w-1/2 rounded-xs mt-0.5" style={{ backgroundColor: accent }} />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
        </div>
      </div>
    );
  }

  if (template.layout === 'two-column') {
    return (
      <div className="w-11 h-14 rounded border border-[#E2E5EA] bg-white overflow-hidden flex flex-shrink-0">
        <div className="w-4 h-full p-1 border-r border-[#E2E5EA] flex flex-col gap-1">
          <div className="h-1.5 w-full rounded-xs bg-[#1F2937]" />
          <div className="h-0.5 bg-[#D1D5DB] rounded-xs w-4/5" />
          <div className="h-0.5 rounded-xs w-2/3 mt-1" style={{ backgroundColor: accent }} />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
        </div>
        <div className="flex-1 p-1 flex flex-col gap-1">
          <div className="h-1 w-3/4 rounded-xs" style={{ backgroundColor: accent }} />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-5/6" />
          <div className="h-1 w-1/2 rounded-xs mt-0.5" style={{ backgroundColor: accent }} />
          <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-11 h-14 rounded border border-[#E2E5EA] bg-white overflow-hidden p-1.5 flex flex-col gap-1 flex-shrink-0">
      <div className={`flex flex-col gap-0.5 pb-1 border-b border-[#E5E7EB] ${isCentered ? 'items-center' : 'items-start'}`}>
        <div className="h-1.5 w-3/4 rounded-xs bg-[#1F2937]" />
        <div className="h-0.5 w-1/2 rounded-xs" style={{ backgroundColor: accent }} />
      </div>
      <div
        className="h-1 w-2/3 rounded-xs"
        style={{
          backgroundColor: template.sectionStyle === 'box' ? '#e5e7eb' : accent,
          borderLeft: template.sectionStyle === 'colorbar' ? `2px solid ${accent}` : 'none',
        }}
      />
      <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
      <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-5/6" />
      <div
        className="h-1 w-1/2 rounded-xs mt-0.5"
        style={{ backgroundColor: template.sectionStyle === 'box' ? '#e5e7eb' : accent }}
      />
      <div className="h-0.5 bg-[#E5E7EB] rounded-xs w-full" />
    </div>
  );
}

export default function TemplateSelector({ selectedTemplate, onSelectTemplate }) {
  const [showSelector, setShowSelector] = useState(false);
  const containerRef = useRef(null);
  const selectedTemplateObj = TEMPLATE_LIST.find((t) => t.id === selectedTemplate) || TEMPLATE_LIST[0];
  const [selectedCategory, setSelectedCategory] = useState(selectedTemplateObj?.category || 'Professional');

  const handleToggleSelector = () => {
    if (!showSelector && selectedTemplateObj?.category) {
      setSelectedCategory(selectedTemplateObj.category);
    }
    setShowSelector((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowSelector(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowSelector(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectTemplate = (templateId) => {
    onSelectTemplate(templateId);
    setShowSelector(false);
  };

  const categories = Object.keys(TEMPLATE_CATEGORIES);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggleSelector}
        className="btn btn-outline btn-sm"
        title="Choose template"
        aria-expanded={showSelector}
        aria-haspopup="menu"
        aria-label={`Choose template (current: ${selectedTemplateObj?.name || 'Classic'})`}
      >
        <span
          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: selectedTemplateObj?.accentColor || '#003399' }}
          aria-hidden="true"
        />
        <span className="truncate max-w-[110px] sm:max-w-none">{selectedTemplateObj?.name || 'Template'}</span>
        <svg className="w-3.5 h-3.5 text-[#4B5563]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showSelector && (
        <div
          className="popover-surface absolute right-0 top-full mt-2 w-[min(340px,calc(100vw-2rem))] sm:w-[376px] rounded-xl z-50 flex flex-col animate-slide-up"
          role="menu"
          aria-label="Resume templates"
        >
          <div className="px-4 py-3 flex items-center justify-between border-b border-[#E2E5EA]">
            <div>
              <h3 className="font-semibold text-[#14171F] text-sm">Resume Templates</h3>
              <p className="text-xs text-[#4B5563]">14 ATS-compatible layouts</p>
            </div>
            <button
              type="button"
              onClick={() => setShowSelector(false)}
              className="text-[#4B5563] hover:text-[#14171F] hover:bg-[#F6F7F9] min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg transition-colors"
              aria-label="Close template selector"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 px-3 py-2.5 border-b border-[#E2E5EA] bg-[#F6F7F9]" role="tablist">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  selectedCategory === category
                    ? 'bg-[#16181D] text-white'
                    : 'bg-white text-[#4B5563] border border-[#E2E5EA] hover:text-[#14171F]'
                }`}
                role="tab"
                aria-selected={selectedCategory === category}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="max-h-80 overflow-y-auto custom-scrollbar p-2.5 space-y-1.5">
            {TEMPLATE_CATEGORIES[selectedCategory]?.map((template) => {
              const isSelected = selectedTemplate === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleSelectTemplate(template.id)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-[#FDF2EE] border-[#C6411E]'
                      : 'bg-white border-[#E2E5EA] hover:border-[#9CA3AF]'
                  }`}
                  role="menuitem"
                >
                  <div className="flex items-center gap-3">
                    <TemplateThumbnail template={template} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#14171F] truncate">{template.name}</span>
                        {isSelected && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#C6411E] text-white flex-shrink-0">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#4B5563] line-clamp-2 mt-0.5">{template.description}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
