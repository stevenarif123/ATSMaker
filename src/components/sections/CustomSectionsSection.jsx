'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';
import ConfirmModal from '../ui/ConfirmModal';

function CustomSectionForm({ section, onSave, onCancel }) {
  const normalizedItems = (section?.items || []).map((item) => ({
    value: typeof item === 'string' ? item : item?.text || item?.name || '',
  }));

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: section?.title || '',
      content: section?.content || '',
      items: normalizedItems.length > 0 ? normalizedItems : [{ value: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const onSubmit = (data) => {
    const cleanItems = (data.items || [])
      .map((item) => item.value?.trim())
      .filter(Boolean);
    onSave({
      title: data.title.trim(),
      content: data.content?.trim() || '',
      items: cleanItems,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 animate-fade-in">
      <div className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-4 py-3">
        <h3 className="text-sm font-semibold text-[#14171F]">
          {section ? 'Edit Custom Section' : 'Add Custom Section'}
        </h3>
        <p className="text-xs text-[#4B5563] mt-0.5">
          Add awards, publications, volunteering, or speaking engagements
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="custom-section-title" className="form-label form-label-required">
          Section Title
        </label>
        <input
          id="custom-section-title"
          type="text"
          className={`form-input ${errors.title ? 'form-input-error' : ''}`}
          placeholder="e.g., Awards & Honors, Publications, Volunteering"
          {...register('title', { required: 'Section title is required' })}
        />
        {errors.title && <p className="form-error">{errors.title.message}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="custom-section-content" className="form-label">
          Description / Paragraph (Optional)
        </label>
        <textarea
          id="custom-section-content"
          className="form-textarea h-24"
          placeholder="Optional introductory summary or paragraph..."
          {...register('content')}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Bullet Items (Optional)</label>
        <p className="form-hint mb-2.5">List individual entries, achievements, or honors</p>
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <input
                type="text"
                aria-label={`Custom item ${index + 1}`}
                className="form-input flex-1"
                placeholder="e.g., Speaker at React Conf 2025: Building Accessible Design Systems"
                {...register(`items.${index}.value`)}
              />
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="btn btn-ghost btn-icon text-[#B91C1C] hover:bg-[#FEF2F2] flex-shrink-0"
                  aria-label={`Remove item ${index + 1}`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => append({ value: '' })}
            className="btn btn-ghost btn-sm text-[#C6411E] hover:bg-[#FDF2EE]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add bullet item
          </button>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-[#E2E5EA]">
        <button type="submit" className="btn btn-primary">
          {section ? 'Update Section' : 'Save Section'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function CustomSectionsSection({ customSections }) {
  const addCustomSection = useResumeStore((s) => s.addCustomSection);
  const updateCustomSection = useResumeStore((s) => s.updateCustomSection);
  const deleteCustomSection = useResumeStore((s) => s.deleteCustomSection);

  const [editingSection, setEditingSection] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const handleSave = (data) => {
    if (editingSection) {
      updateCustomSection(editingSection.id, data);
    } else {
      addCustomSection(data);
    }
    setEditingSection(null);
    setShowForm(false);
  };

  const handleEdit = (section) => {
    setEditingSection(section);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingSection(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <div>
          <h2 className="text-lg font-semibold text-[#14171F]">Custom Sections</h2>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Create additional sections such as Awards, Publications, or Volunteering
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="btn btn-dark btn-sm flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Section
          </button>
        )}
      </div>

      {showForm ? (
        <CustomSectionForm
          section={editingSection}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      ) : (
        <div>
          {customSections.length === 0 ? (
            <div className="empty-state">
              <svg className="empty-state-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="empty-state-title">No custom sections added</h3>
              <p className="empty-state-description">
                Create custom sections for publications, honors, patents, or community work.
              </p>
              <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary btn-sm">
                Add Custom Section
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {customSections.map((section) => (
                <div key={section.id} className="item-card">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[#14171F]">{section.title}</h3>
                      {section.content && (
                        <p className="text-sm text-[#4B5563] mt-1 line-clamp-2">{section.content}</p>
                      )}
                      {section.items && section.items.length > 0 && (
                        <ul className="mt-2 space-y-1 list-disc list-inside marker:text-[#6B7280]">
                          {section.items.slice(0, 3).map((item, idx) => (
                            <li key={idx} className="text-xs text-[#4B5563] truncate">
                              {typeof item === 'string' ? item : item?.text || item?.name || ''}
                            </li>
                          ))}
                          {section.items.length > 3 && (
                            <li className="text-xs text-[#4B5563] list-none">
                              +{section.items.length - 3} more
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEdit(section)}
                        className="btn btn-ghost btn-sm btn-icon"
                        title="Edit"
                        aria-label={`Edit ${section.title}`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(section.id)}
                        className="btn btn-ghost btn-sm btn-icon text-[#B91C1C] hover:bg-[#FEF2F2]"
                        title="Delete"
                        aria-label={`Delete ${section.title}`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Custom Section"
        message="Are you sure you want to delete this custom section? This cannot be undone."
        onConfirm={() => {
          if (deleteTargetId) deleteCustomSection(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
