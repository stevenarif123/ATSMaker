'use client';

import { useState, useMemo, useEffect } from 'react';
import { useResumeStore } from '../../store/resumeStore';

export default function VersionManager({ onClose }) {
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const versionsMap = useResumeStore((s) => s.versions);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const switchVersion = useResumeStore((s) => s.switchVersion);
  const renameVersion = useResumeStore((s) => s.renameVersion);
  const deleteVersion = useResumeStore((s) => s.deleteVersion);
  const duplicateVersion = useResumeStore((s) => s.duplicateVersion);
  const createVersion = useResumeStore((s) => s.createVersion);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const versions = useMemo(() => {
    const arr = Object.entries(versionsMap || {}).map(([id, version]) => ({
      ...version,
      id,
    }));
    return arr.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }, [versionsMap]);

  const handleRename = (id, currentName) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const handleSaveRename = (id) => {
    if (editingName.trim()) {
      renameVersion(id, editingName.trim());
    }
    setEditingId(null);
    setEditingName('');
  };

  const handleDeleteConfirm = (id) => {
    if (versions.length <= 1) return;
    deleteVersion(id);
    setConfirmDeleteId(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="version-manager-title"
    >
      <div
        className="popover-surface rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-[#E2E5EA] px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 id="version-manager-title" className="text-lg font-semibold text-[#14171F]">
              Resume Versions
            </h2>
            <p className="text-xs text-[#4B5563] mt-0.5">
              Keep tailored resume versions for different roles
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#4B5563] hover:text-[#14171F] hover:bg-[#F6F7F9] p-2 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mx-6 mt-5 p-4 bg-[#FEFCE8] border border-[#FDE047] rounded-lg">
          <p className="text-sm font-semibold text-[#854D0E]">Local Storage Notice</p>
          <p className="text-xs text-[#854D0E] mt-1 leading-relaxed">
            Resumes are stored in your browser. Clearing browser site data removes them.{' '}
            <strong>Save JSON backups regularly</strong> from the File menu.
          </p>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <button
              type="button"
              onClick={() => createVersion()}
              className="btn btn-primary btn-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Version
            </button>
            {versions.length <= 1 && (
              <span className="text-xs text-[#4B5563]">At least 1 version is required</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {versions.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <p className="text-[#4B5563]">No resume versions yet</p>
              </div>
            ) : (
              versions.map((version) => {
                const isActive = activeResumeId === version.id;
                return (
                  <div
                    key={version.id}
                    className={`border rounded-lg p-4 transition-colors ${
                      isActive
                        ? 'border-[#C6411E] bg-[#FDF2EE]'
                        : 'border-[#E2E5EA] bg-[#F6F7F9]'
                    }`}
                  >
                    <div className="mb-2.5">
                      {editingId === version.id ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="form-input py-1.5 text-sm flex-1"
                            aria-label="Version name"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSaveRename(version.id);
                              } else if (e.key === 'Escape') {
                                e.stopPropagation();
                                setEditingId(null);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveRename(version.id)}
                            className="btn btn-sm btn-success"
                            aria-label="Save name"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-sm text-[#14171F]">{version.name}</h3>
                          {isActive && (
                            <span className="px-2 py-0.5 text-xs font-semibold bg-[#C6411E] text-white rounded">
                              Active
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-[#4B5563] mb-4 tabular-nums-ui">
                      Updated: {formatDate(version.updatedAt)}
                    </p>

                    <div className="flex gap-2 flex-wrap">
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => switchVersion(version.id)}
                          className="btn btn-sm btn-dark text-xs"
                        >
                          Switch
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRename(version.id, version.name)}
                        className="btn btn-sm btn-outline text-xs"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateVersion(version.id)}
                        className="btn btn-sm btn-outline text-xs"
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(version.id)}
                        className="btn btn-sm btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2] text-xs"
                        disabled={versions.length <= 1}
                      >
                        Delete
                      </button>
                    </div>

                    {confirmDeleteId === version.id && (
                      <div className="mt-4 pt-3 border-t border-[#E2E5EA]">
                        <p className="text-xs text-[#B91C1C] font-medium mb-2.5">
                          Delete &ldquo;{version.name}&rdquo;? This cannot be undone.
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteConfirm(version.id)}
                            className="btn btn-sm btn-error text-xs"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="btn btn-sm btn-outline text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
