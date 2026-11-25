import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';

export default function PersonalInfoSection({ data }) {
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);
  const {
    register,
    formState: { errors },
  } = useForm({
    defaultValues: data,
    mode: 'onChange',
  });

  const handleInputChange = (field, value) => {
    updatePersonalInfo(field, value);
  };

  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      <div className="pb-4 border-b border-[#E2E5EA]">
        <h2 className="text-lg font-semibold text-[#14171F]">Personal Information</h2>
        <p className="text-sm text-[#4B5563] mt-0.5">
          Contact details and opening summary for the top of your resume
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="pi-fullName" className="form-label form-label-required">
          Full Name
        </label>
        <input
          id="pi-fullName"
          type="text"
          className={`form-input ${errors.fullName ? 'form-input-error' : ''}`}
          placeholder="Your full name"
          {...register('fullName', {
            required: 'Full name is required',
            onChange: (e) => handleInputChange('fullName', e.target.value),
          })}
        />
        {errors.fullName && <p className="form-error">{errors.fullName.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="pi-email" className="form-label form-label-required">
            Email
          </label>
          <input
            id="pi-email"
            type="email"
            className={`form-input ${errors.email ? 'form-input-error' : ''}`}
            placeholder="you@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
              onChange: (e) => handleInputChange('email', e.target.value),
            })}
          />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="pi-phone" className="form-label form-label-required">
            Phone
          </label>
          <input
            id="pi-phone"
            type="tel"
            className={`form-input ${errors.phone ? 'form-input-error' : ''}`}
            placeholder="+1 (555) 010-2468"
            {...register('phone', {
              required: 'Phone is required',
              onChange: (e) => handleInputChange('phone', e.target.value),
            })}
          />
          {errors.phone && <p className="form-error">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="pi-location" className="form-label form-label-required">
          Location
        </label>
        <input
          id="pi-location"
          type="text"
          className={`form-input ${errors.location ? 'form-input-error' : ''}`}
          placeholder="City, Country"
          {...register('location', {
            required: 'Location is required',
            onChange: (e) => handleInputChange('location', e.target.value),
          })}
        />
        {errors.location && <p className="form-error">{errors.location.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="pi-website" className="form-label">
            Website
          </label>
          <input
            id="pi-website"
            type="url"
            className="form-input"
            placeholder="https://yourwebsite.com"
            {...register('website', {
              onChange: (e) => handleInputChange('website', e.target.value),
            })}
          />
        </div>

        <div className="form-group">
          <label htmlFor="pi-linkedin" className="form-label">
            LinkedIn
          </label>
          <input
            id="pi-linkedin"
            type="url"
            className="form-input"
            placeholder="https://linkedin.com/in/yourprofile"
            {...register('linkedin', {
              onChange: (e) => handleInputChange('linkedin', e.target.value),
            })}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="pi-github" className="form-label">
          GitHub
        </label>
        <input
          id="pi-github"
          type="url"
          className="form-input"
          placeholder="https://github.com/yourusername"
          {...register('github', {
            onChange: (e) => handleInputChange('github', e.target.value),
          })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="pi-summary" className="form-label">
          Professional Summary
        </label>
        <textarea
          id="pi-summary"
          className="form-textarea h-32"
          placeholder="Write a 2 to 4 sentence summary covering your core role, experience level, and measurable strengths."
          {...register('summary', {
            onChange: (e) => handleInputChange('summary', e.target.value),
          })}
        />
        <p className="form-hint">
          Aim for 50+ characters tailored to the roles you are targeting.
        </p>
      </div>
    </form>
  );
}
