'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';
import ConfirmModal from '../ui/ConfirmModal';

export default function LinksSection({ links }) {
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const addLink = useResumeStore((s) => s.addLink);
  const updateLink = useResumeStore((s) => s.updateLink);
  const deleteLink = useResumeStore((s) => s.deleteLink);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      label: '',
      url: '',
    },
  });

  const onSubmit = (data) => {
    if (editingId) {
      updateLink(editingId, data);
      setEditingId(null);
    } else {
      addLink(data);
    }
    reset();
  };

  const handleEdit = (link) => {
    setEditingId(link.id);
    setValue('label', link.label || '');
    setValue('url', link.url || '');
  };

  const handleCancel = () => {
    setEditingId(null);
    reset();
  };

  const linkPresets = [
    { label: 'Portfolio' },
    { label: 'Dribbble' },
    { label: 'Behance' },
    { label: 'Medium' },
    { label: 'X / Twitter' },
    { label: 'Stack Overflow' },
  ];

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#E2E5EA]">
        <h2 className="text-lg font-semibold text-[#14171F]">Links</h2>
        <p className="text-sm text-[#4B5563] mt-0.5">
          Add portfolio, writing, or technical profile links
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#4B5563] mr-1">Quick label:</span>
        {linkPresets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setValue('label', preset.label);
              setValue('url', '');
            }}
            className="text-xs px-2.5 py-1.5 bg-[#F6F7F9] border border-[#E2E5EA] hover:border-[#9CA3AF] rounded-md text-[#14171F] transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label htmlFor="link-label" className="form-label form-label-required">
              Label
            </label>
            <input
              id="link-label"
              {...register('label', { required: 'Label is required' })}
              type="text"
              className={`form-input ${errors.label ? 'form-input-error' : ''}`}
              placeholder="e.g., Portfolio, Blog"
            />
            {errors.label && <p className="form-error">{errors.label.message}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="link-url" className="form-label form-label-required">
              URL
            </label>
            <input
              id="link-url"
              {...register('url', {
                required: 'URL is required',
                pattern: {
                  value: /^(https?:\/\/|www\.)/i,
                  message: 'Please enter a valid URL starting with http://, https://, or www.',
                },
              })}
              type="url"
              className={`form-input ${errors.url ? 'form-input-error' : ''}`}
              placeholder="https://example.com"
            />
            {errors.url && <p className="form-error">{errors.url.message}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" onClick={handleCancel} className="btn btn-outline btn-sm">
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Update Link' : 'Add Link'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {links.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-state-title">No additional links added</h3>
            <p className="empty-state-description mb-0">
              Add external portfolio or case study links using the form above.
            </p>
          </div>
        ) : (
          links.map((link) => (
            <div key={link.id} className="item-card flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-sm text-[#14171F]">{link.label}</span>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs text-[#9A2F13] hover:text-[#C6411E] underline truncate mt-0.5"
                >
                  {link.url}
                </a>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(link)}
                  className="btn btn-ghost btn-sm btn-icon"
                  title="Edit"
                  aria-label={`Edit ${link.label}`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(link.id)}
                  className="btn btn-ghost btn-sm btn-icon text-[#B91C1C] hover:bg-[#FEF2F2]"
                  title="Delete"
                  aria-label={`Delete ${link.label}`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Link"
        message="Are you sure you want to delete this link?"
        onConfirm={() => {
          if (deleteTargetId) deleteLink(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
