'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';
import ConfirmModal from '../ui/ConfirmModal';
import { formatDateRange } from '../../lib/templateMetadata';

function EducationForm({ education, onSave, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: education || {
      degree: '',
      school: '',
      location: '',
      startDate: '',
      endDate: '',
      gpa: '',
    },
  });

  const onSubmit = (data) => {
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 animate-fade-in">
      <div className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-4 py-3">
        <h3 className="text-sm font-semibold text-[#14171F]">
          {education ? 'Edit Education' : 'Add Education'}
        </h3>
        <p className="text-xs text-[#4B5563] mt-0.5">
          Enter your degree, school, and graduation dates
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="edu-degree" className="form-label form-label-required">
          Degree / Program
        </label>
        <input
          id="edu-degree"
          type="text"
          className={`form-input ${errors.degree ? 'form-input-error' : ''}`}
          placeholder="e.g., B.S. in Computer Science"
          {...register('degree', { required: 'Degree is required' })}
        />
        {errors.degree && <p className="form-error">{errors.degree.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="edu-school" className="form-label form-label-required">
            School / University
          </label>
          <input
            id="edu-school"
            type="text"
            className={`form-input ${errors.school ? 'form-input-error' : ''}`}
            placeholder="University name"
            {...register('school', { required: 'School is required' })}
          />
          {errors.school && <p className="form-error">{errors.school.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="edu-location" className="form-label form-label-required">
            Location
          </label>
          <input
            id="edu-location"
            type="text"
            className={`form-input ${errors.location ? 'form-input-error' : ''}`}
            placeholder="City, Country"
            {...register('location', { required: 'Location is required' })}
          />
          {errors.location && <p className="form-error">{errors.location.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="edu-startDate" className="form-label form-label-required">
            Start Date
          </label>
          <input
            id="edu-startDate"
            type="month"
            className={`form-input ${errors.startDate ? 'form-input-error' : ''}`}
            {...register('startDate', { required: 'Start date is required' })}
          />
          {errors.startDate && <p className="form-error">{errors.startDate.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="edu-endDate" className="form-label form-label-required">
            End Date (or Expected)
          </label>
          <input
            id="edu-endDate"
            type="month"
            className={`form-input ${errors.endDate ? 'form-input-error' : ''}`}
            {...register('endDate', { required: 'End date is required' })}
          />
          {errors.endDate && <p className="form-error">{errors.endDate.message}</p>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="edu-gpa" className="form-label">
          GPA (Optional)
        </label>
        <input
          id="edu-gpa"
          type="text"
          className="form-input"
          placeholder="e.g., 3.80 / 4.00"
          {...register('gpa')}
        />
      </div>

      <div className="flex gap-3 pt-4 border-t border-[#E2E5EA]">
        <button type="submit" className="btn btn-primary">
          {education ? 'Update Education' : 'Save Education'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}

function EducationItem({ education, onEdit, onDelete }) {
  return (
    <div className="item-card group">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-[#14171F]">{education.degree}</h3>
          <p className="text-sm text-[#4B5563]">
            {education.school}
            {education.location ? ` · ${education.location}` : ''}
          </p>
          <p className="text-xs text-[#4B5563] mt-1 tabular-nums-ui">
            {formatDateRange(education.startDate, education.endDate, false)}
            {education.gpa && <span className="ml-2">· GPA: {education.gpa}</span>}
          </p>
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={() => onEdit(education)}
            className="btn btn-ghost btn-sm btn-icon"
            title="Edit"
            aria-label={`Edit ${education.degree}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onDelete(education.id)}
            className="btn btn-ghost btn-sm btn-icon text-[#B91C1C] hover:bg-[#FEF2F2]"
            title="Delete"
            aria-label={`Delete ${education.degree}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EducationSection({ education }) {
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const deleteEducation = useResumeStore((s) => s.deleteEducation);

  const [editingEducation, setEditingEducation] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const handleSave = (data) => {
    if (editingEducation) {
      updateEducation(editingEducation.id, data);
    } else {
      addEducation(data);
    }
    setEditingEducation(null);
    setShowForm(false);
  };

  const handleEdit = (edu) => {
    setEditingEducation(edu);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingEducation(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <div>
          <h2 className="text-lg font-semibold text-[#14171F]">Education</h2>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Add academic degrees, diplomas, or bootcamps
          </p>
        </div>
        {!showForm && (
          <button type="button" onClick={() => setShowForm(true)} className="btn btn-dark btn-sm flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Education
          </button>
        )}
      </div>

      {showForm ? (
        <EducationForm education={editingEducation} onSave={handleSave} onCancel={handleCancel} />
      ) : (
        <div>
          {education.length === 0 ? (
            <div className="empty-state">
              <svg className="empty-state-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
              <h3 className="empty-state-title">No education added</h3>
              <p className="empty-state-description">
                Add your degrees or academic credentials to complete your profile.
              </p>
              <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary btn-sm">
                Add Education
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {education.map((edu) => (
                <EducationItem
                  key={edu.id}
                  education={edu}
                  onEdit={handleEdit}
                  onDelete={setDeleteTargetId}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Education Entry"
        message="Are you sure you want to delete this education entry? This cannot be undone."
        onConfirm={() => {
          if (deleteTargetId) deleteEducation(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
