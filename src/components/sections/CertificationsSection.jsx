'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';
import ConfirmModal from '../ui/ConfirmModal';
import { formatMonthYear } from '../../lib/templateMetadata';

export default function CertificationsSection({ certifications }) {
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const addCertification = useResumeStore((s) => s.addCertification);
  const updateCertification = useResumeStore((s) => s.updateCertification);
  const deleteCertification = useResumeStore((s) => s.deleteCertification);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      issuer: '',
      date: '',
      url: '',
    },
  });

  const onSubmit = (data) => {
    if (editingId) {
      updateCertification(editingId, data);
      setEditingId(null);
    } else {
      addCertification(data);
    }
    reset();
  };

  const handleEdit = (cert) => {
    setEditingId(cert.id);
    setValue('name', cert.name || '');
    setValue('issuer', cert.issuer || '');
    setValue('date', cert.date || '');
    setValue('url', cert.url || '');
  };

  const handleCancel = () => {
    setEditingId(null);
    reset();
  };

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#E2E5EA]">
        <h2 className="text-lg font-semibold text-[#14171F]">Certifications</h2>
        <p className="text-sm text-[#4B5563] mt-0.5">
          Add licenses, technical certificates, and credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 form-group">
            <label htmlFor="cert-name" className="form-label form-label-required">
              Certification Name
            </label>
            <input
              id="cert-name"
              {...register('name', { required: 'Certification name is required' })}
              type="text"
              className={`form-input ${errors.name ? 'form-input-error' : ''}`}
              placeholder="e.g., AWS Solutions Architect"
            />
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="cert-issuer" className="form-label">
              Issuing Organization
            </label>
            <input
              id="cert-issuer"
              {...register('issuer')}
              type="text"
              className="form-input"
              placeholder="e.g., Amazon Web Services"
            />
          </div>

          <div className="form-group">
            <label htmlFor="cert-date" className="form-label">
              Date
            </label>
            <input
              id="cert-date"
              {...register('date')}
              type="text"
              className="form-input"
              placeholder="e.g., Dec 2024 or 2024"
            />
          </div>

          <div className="md:col-span-2 form-group">
            <label htmlFor="cert-url" className="form-label">
              Credential URL (Optional)
            </label>
            <input
              id="cert-url"
              {...register('url')}
              type="url"
              className="form-input"
              placeholder="https://..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" onClick={handleCancel} className="btn btn-outline btn-sm">
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Update Certification' : 'Add Certification'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {certifications.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-state-title">No certifications added</h3>
            <p className="empty-state-description mb-0">
              Use the form above if you hold relevant industry certifications.
            </p>
          </div>
        ) : (
          certifications.map((cert) => (
            <div key={cert.id} className="item-card">
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-[#14171F]">{cert.name}</h3>
                  {cert.issuer && <p className="text-sm text-[#4B5563]">{cert.issuer}</p>}
                  {cert.date && <p className="text-xs text-[#4B5563] mt-1 tabular-nums-ui">{formatMonthYear(cert.date)}</p>}
                  {cert.url && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#9A2F13] hover:text-[#C6411E] underline mt-1.5 inline-block"
                    >
                      View Credential
                    </a>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(cert)}
                    className="btn btn-ghost btn-sm btn-icon"
                    title="Edit"
                    aria-label={`Edit ${cert.name}`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(cert.id)}
                    className="btn btn-ghost btn-sm btn-icon text-[#B91C1C] hover:bg-[#FEF2F2]"
                    title="Delete"
                    aria-label={`Delete ${cert.name}`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Certification"
        message="Are you sure you want to delete this certification?"
        onConfirm={() => {
          if (deleteTargetId) deleteCertification(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
