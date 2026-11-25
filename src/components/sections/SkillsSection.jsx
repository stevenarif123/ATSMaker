'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';

function SkillForm({ skill, onSave, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: skill || {
      name: '',
      level: '',
    },
  });

  const onSubmit = (data) => {
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 animate-fade-in">
      <div className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-4 py-3">
        <h3 className="text-sm font-semibold text-[#14171F]">
          {skill ? 'Edit Skill' : 'Add Skill'}
        </h3>
        <p className="text-xs text-[#4B5563] mt-0.5">
          Match keywords listed in your target job descriptions
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="skill-name" className="form-label form-label-required">
          Skill Name
        </label>
        <input
          id="skill-name"
          type="text"
          className={`form-input ${errors.name ? 'form-input-error' : ''}`}
          placeholder="e.g., TypeScript, Financial Modeling, SQL"
          {...register('name', { required: 'Skill name is required' })}
        />
        {errors.name && <p className="form-error">{errors.name.message}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="skill-level" className="form-label">
          Proficiency Level (Optional)
        </label>
        <select id="skill-level" className="form-select" {...register('level')}>
          <option value="">Select level</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Expert">Expert</option>
        </select>
        <p className="form-hint">Optional label for your own tracking</p>
      </div>

      <div className="flex gap-3 pt-4 border-t border-[#E2E5EA]">
        <button type="submit" className="btn btn-primary">
          {skill ? 'Update Skill' : 'Save Skill'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}

function SkillChip({ skill, onEdit, onDelete }) {
  return (
    <div className="group inline-flex items-center gap-2 bg-[#F6F7F9] border border-[#E2E5EA] hover:border-[#9CA3AF] rounded-lg px-3 py-2 transition-colors">
      <span className="text-sm font-medium text-[#14171F]">{skill.name}</span>
      {skill.level && (
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-white border border-[#E2E5EA] text-[#4B5563]">
          {skill.level}
        </span>
      )}
      <div className="flex items-center gap-1 ml-1">
        <button
          type="button"
          onClick={() => onEdit(skill)}
          className="p-1.5 text-[#4B5563] hover:text-[#14171F] hover:bg-white rounded transition-colors"
          title="Edit"
          aria-label={`Edit ${skill.name}`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onDelete(skill.id)}
          className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded transition-colors"
          title="Delete"
          aria-label={`Delete ${skill.name}`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function SkillsSection({ skills }) {
  const addSkill = useResumeStore((s) => s.addSkill);
  const updateSkill = useResumeStore((s) => s.updateSkill);
  const deleteSkill = useResumeStore((s) => s.deleteSkill);

  const [editingSkill, setEditingSkill] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const handleSave = (data) => {
    if (editingSkill) {
      updateSkill(editingSkill.id, data);
    } else {
      addSkill(data);
    }
    setEditingSkill(null);
    setShowForm(false);
  };

  const handleEdit = (skill) => {
    setEditingSkill(skill);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingSkill(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <div>
          <h2 className="text-lg font-semibold text-[#14171F]">Skills</h2>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Aim for 5+ relevant technical or domain skills
          </p>
        </div>
        {!showForm && (
          <button type="button" onClick={() => setShowForm(true)} className="btn btn-dark btn-sm flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Skill
          </button>
        )}
      </div>

      {showForm ? (
        <SkillForm skill={editingSkill} onSave={handleSave} onCancel={handleCancel} />
      ) : (
        <div>
          {skills.length === 0 ? (
            <div className="empty-state">
              <svg className="empty-state-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <h3 className="empty-state-title">No skills added</h3>
              <p className="empty-state-description">
                Add core tools, languages, and methodologies relevant to your target roles.
              </p>
              <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary btn-sm">
                Add Skill
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {skills.map((skill) => (
                <SkillChip key={skill.id} skill={skill} onEdit={handleEdit} onDelete={deleteSkill} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
