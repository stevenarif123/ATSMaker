import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useCoverLetterStore } from '../../store/coverLetterStore';
import { useResumeStore } from '../../store/resumeStore';

export default function CoverLetterForm() {
  const coverLetters = useCoverLetterStore((s) => s.coverLetters);
  const activeCoverLetterId = useCoverLetterStore((s) => s.activeCoverLetterId);
  const updateCoverLetter = useCoverLetterStore((s) => s.updateCoverLetter);

  const versions = useResumeStore((s) => s.versions);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);

  const activeCoverLetter = coverLetters.find((cl) => cl.id === activeCoverLetterId) || null;
  const activeResume = versions?.[activeResumeId] || Object.values(versions || {})[0];
  const resumeVersionsList = Object.entries(versions || {}).map(([id, v]) => ({
    id,
    name: v.name || 'Untitled Resume',
  }));

  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    mode: 'onChange',
    defaultValues: activeCoverLetter || {
      recipientName: '',
      company: '',
      date: new Date().toISOString().split('T')[0],
      salutation: 'Dear Hiring Manager',
      bodyParagraphs: [{ text: '' }, { text: '' }, { text: '' }],
      closing: 'Sincerely',
      signature: activeResume?.personalInfo?.fullName || '',
      associatedResumeId: '',
      templateId: 'formal',
    },
  });

  useEffect(() => {
    if (activeCoverLetter?.templateId) {
      setValue('templateId', activeCoverLetter.templateId);
    }
  }, [activeCoverLetter?.templateId, setValue]);

  useEffect(() => {
    if (activeCoverLetter?.signature !== undefined) {
      setValue('signature', activeCoverLetter.signature);
    }
  }, [activeCoverLetter?.signature, setValue]);

  const { fields: bodyFields, append, remove } = useFieldArray({
    control,
    name: 'bodyParagraphs',
  });

  const handleFieldChange = (field, value) => {
    if (activeCoverLetter) {
      updateCoverLetter(activeCoverLetter.id, { [field]: value });
    }
  };

  const handleBodyParagraphChange = (index, text) => {
    if (activeCoverLetter) {
      const updatedBodyParagraphs = [...(activeCoverLetter.bodyParagraphs || [{}, {}, {}])];
      updatedBodyParagraphs[index] = { text };
      updateCoverLetter(activeCoverLetter.id, {
        bodyParagraphs: updatedBodyParagraphs,
      });
    }
  };

  const addBodyParagraph = () => {
    append({ text: '' });
    if (activeCoverLetter) {
      const updatedBodyParagraphs = [...(activeCoverLetter.bodyParagraphs || []), { text: '' }];
      updateCoverLetter(activeCoverLetter.id, {
        bodyParagraphs: updatedBodyParagraphs,
      });
    }
  };

  const removeBodyParagraph = (index) => {
    remove(index);
    if (activeCoverLetter) {
      const updatedBodyParagraphs = (activeCoverLetter.bodyParagraphs || []).filter((_, i) => i !== index);
      updateCoverLetter(activeCoverLetter.id, {
        bodyParagraphs: updatedBodyParagraphs,
      });
    }
  };

  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="cl-recipientName" className="form-label form-label-required">
            Recipient Name
          </label>
          <input
            id="cl-recipientName"
            type="text"
            className={`form-input ${errors.recipientName ? 'form-input-error' : ''}`}
            placeholder="Hiring Manager or Recruiter Name"
            {...register('recipientName', {
              required: 'Recipient name is required',
              onChange: (e) => handleFieldChange('recipientName', e.target.value),
            })}
          />
          {errors.recipientName && <p className="form-error">{errors.recipientName.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="cl-company" className="form-label form-label-required">
            Company
          </label>
          <input
            id="cl-company"
            type="text"
            className={`form-input ${errors.company ? 'form-input-error' : ''}`}
            placeholder="Company name"
            {...register('company', {
              required: 'Company name is required',
              onChange: (e) => handleFieldChange('company', e.target.value),
            })}
          />
          {errors.company && <p className="form-error">{errors.company.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="cl-date" className="form-label form-label-required">
            Date
          </label>
          <input
            id="cl-date"
            type="date"
            className={`form-input ${errors.date ? 'form-input-error' : ''}`}
            {...register('date', {
              required: 'Date is required',
              onChange: (e) => handleFieldChange('date', e.target.value),
            })}
          />
          {errors.date && <p className="form-error">{errors.date.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="cl-salutation" className="form-label form-label-required">
            Salutation
          </label>
          <input
            id="cl-salutation"
            type="text"
            className={`form-input ${errors.salutation ? 'form-input-error' : ''}`}
            placeholder="Dear Hiring Manager"
            {...register('salutation', {
              required: 'Salutation is required',
              onChange: (e) => handleFieldChange('salutation', e.target.value),
            })}
          />
          {errors.salutation && <p className="form-error">{errors.salutation.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="cl-associatedResumeId" className="form-label">
            Linked Resume Version
          </label>
          <select
            id="cl-associatedResumeId"
            className="form-select"
            {...register('associatedResumeId', {
              onChange: (e) => handleFieldChange('associatedResumeId', e.target.value || null),
            })}
          >
            <option value="">Use Active Resume ({activeResume?.name || 'Default'})</option>
            {resumeVersionsList.map((ver) => (
              <option key={ver.id} value={ver.id}>
                {ver.name}
              </option>
            ))}
          </select>
          <p className="form-hint">Pulls sender contact header automatically</p>
        </div>

        <div className="form-group">
          <label htmlFor="cl-templateId" className="form-label form-label-required">
            Format Style
          </label>
          <select
            id="cl-templateId"
            className={`form-select ${errors.templateId ? 'form-input-error' : ''}`}
            {...register('templateId', {
              required: 'Template is required',
              onChange: (e) => handleFieldChange('templateId', e.target.value),
            })}
          >
            <option value="formal">Formal</option>
            <option value="modern">Modern</option>
            <option value="minimal">Minimal</option>
          </select>
          {errors.templateId && <p className="form-error">{errors.templateId.message}</p>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label form-label-required">Body Paragraphs</label>
        <div className="space-y-4">
          {bodyFields.map((field, index) => (
            <div key={field.id}>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor={`cl-paragraph-${index}`} className="text-xs font-semibold text-[#4B5563]">
                  Paragraph {index + 1}
                </label>
                {bodyFields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBodyParagraph(index)}
                    className="text-xs text-[#B91C1C] hover:underline font-medium py-0.5"
                    aria-label={`Remove paragraph ${index + 1}`}
                  >
                    Remove
                  </button>
                )}
              </div>
              <textarea
                id={`cl-paragraph-${index}`}
                className="form-textarea h-24"
                placeholder={`Write paragraph ${index + 1}...`}
                {...register(`bodyParagraphs.${index}.text`, {
                  onChange: (e) => handleBodyParagraphChange(index, e.target.value),
                })}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addBodyParagraph}
          className="btn btn-ghost btn-sm text-[#C6411E] hover:bg-[#FDF2EE] mt-2"
        >
          + Add Paragraph
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="cl-closing" className="form-label form-label-required">
            Closing
          </label>
          <input
            id="cl-closing"
            type="text"
            className={`form-input ${errors.closing ? 'form-input-error' : ''}`}
            placeholder="Sincerely"
            {...register('closing', {
              required: 'Closing is required',
              onChange: (e) => handleFieldChange('closing', e.target.value),
            })}
          />
          {errors.closing && <p className="form-error">{errors.closing.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="cl-signature" className="form-label form-label-required">
            Signature
          </label>
          <input
            id="cl-signature"
            type="text"
            className={`form-input ${errors.signature ? 'form-input-error' : ''}`}
            placeholder="Your full name"
            {...register('signature', {
              required: 'Signature is required',
              onChange: (e) => handleFieldChange('signature', e.target.value),
            })}
          />
          {errors.signature && <p className="form-error">{errors.signature.message}</p>}
        </div>
      </div>
    </form>
  );
}
