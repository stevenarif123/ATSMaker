'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';

export default function LanguagesSection({ languages }) {
  const [editingId, setEditingId] = useState(null);
  const addLanguage = useResumeStore((s) => s.addLanguage);
  const updateLanguage = useResumeStore((s) => s.updateLanguage);
  const deleteLanguage = useResumeStore((s) => s.deleteLanguage);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      level: '',
    },
  });

  const onSubmit = (data) => {
    if (editingId) {
      updateLanguage(editingId, data);
      setEditingId(null);
    } else {
      addLanguage(data);
    }
    reset();
  };

  const handleEdit = (lang) => {
    setEditingId(lang.id);
    setValue('name', lang.name || '');
    setValue('level', lang.level || '');
  };

  const handleCancel = () => {
    setEditingId(null);
    reset();
  };

  const proficiencyLevels = ['Native', 'Fluent', 'Advanced', 'Intermediate', 'Basic'];

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#E2E5EA]">
        <h2 className="text-lg font-semibold text-[#14171F]">Languages</h2>
        <p className="text-sm text-[#4B5563] mt-0.5">
          Add spoken or written languages relevant to your target roles
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label htmlFor="lang-name" className="form-label form-label-required">
              Language
            </label>
            <input
              id="lang-name"
              {...register('name', { required: 'Language is required' })}
              type="text"
              className={`form-input ${errors.name ? 'form-input-error' : ''}`}
              placeholder="e.g., English, Indonesian"
            />
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="lang-level" className="form-label">
              Proficiency Level
            </label>
            <select id="lang-level" {...register('level')} className="form-select">
              <option value="">Select level</option>
              {proficiencyLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" onClick={handleCancel} className="btn btn-outline btn-sm">
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Update Language' : 'Add Language'}
          </button>
        </div>
      </form>

      <div>
        {languages.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-state-title">No languages added</h3>
            <p className="empty-state-description mb-0">
              Use the form above to add languages and proficiency levels.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {languages.map((lang) => (
              <div
                key={lang.id}
                className="inline-flex items-center gap-2 bg-white border border-[#E2E5EA] rounded-lg px-3.5 py-2"
              >
                <span className="text-sm font-medium text-[#14171F]">{lang.name}</span>
                {lang.level && (
                  <span className="text-xs text-[#4B5563] bg-[#F6F7F9] border border-[#E2E5EA] px-2 py-0.5 rounded">
                    {lang.level}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleEdit(lang)}
                  className="p-1 text-[#4B5563] hover:text-[#14171F] rounded"
                  title="Edit"
                  aria-label={`Edit ${lang.name}`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => deleteLanguage(lang.id)}
                  className="p-1 text-[#B91C1C] hover:bg-[#FEF2F2] rounded"
                  title="Delete"
                  aria-label={`Delete ${lang.name}`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
