import { useCoverLetterStore } from '../store/coverLetterStore';
import { useResumeStore } from '../store/resumeStore';
import { formatLocalDate } from '../lib/templateMetadata';

export const COVER_LETTER_TEMPLATES = [
  { id: 'formal', name: 'Formal', description: 'Traditional business format' },
  { id: 'modern', name: 'Modern', description: 'Contemporary style' },
  { id: 'minimal', name: 'Minimal', description: 'Clean and simple' },
];

export default function CoverLetterPreview({ id, template = 'formal' }) {
  const coverLetters = useCoverLetterStore((s) => s.coverLetters);
  const activeCoverLetterId = useCoverLetterStore((s) => s.activeCoverLetterId);
  const versions = useResumeStore((s) => s.versions);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);

  const activeCoverLetter = coverLetters.find((cl) => cl.id === activeCoverLetterId) || null;
  const linkedResume =
    (activeCoverLetter?.associatedResumeId && versions[activeCoverLetter.associatedResumeId]) ||
    versions[activeResumeId] ||
    Object.values(versions || {})[0];
  const personalInfo = linkedResume?.personalInfo || {};

  if (!activeCoverLetter) {
    return (
      <div
        id={id}
        style={{ width: '816px', minHeight: '1056px' }}
        className="p-12 bg-white flex items-center justify-center text-[#4B5563]"
      >
        <p className="text-sm">Create or select a cover letter to preview it here.</p>
      </div>
    );
  }

  const templateStyles = {
    formal: {
      container: 'font-serif',
      lineHeight: 'leading-relaxed',
      paragraph: 'mb-4 text-left',
      margins: 'p-12',
      fontSize: 'text-sm',
    },
    modern: {
      container: 'font-sans',
      lineHeight: 'leading-relaxed',
      paragraph: 'mb-4 text-left',
      margins: 'p-10',
      fontSize: 'text-sm',
    },
    minimal: {
      container: 'font-sans',
      lineHeight: 'leading-relaxed',
      paragraph: 'mb-3 text-xs text-left',
      margins: 'p-8',
      fontSize: 'text-xs',
    },
  };

  const styles = templateStyles[template] || templateStyles.formal;

  return (
    <div
      id={id}
      style={{ width: '816px', minHeight: '1056px' }}
      className={`bg-white ${styles.margins} ${styles.container} ${styles.fontSize} text-slate-900`}
    >
      <div className={`mb-8 ${template === 'formal' ? 'text-center' : ''}`}>
        {personalInfo.fullName && (
          <div className="font-bold text-lg text-slate-900">{personalInfo.fullName}</div>
        )}
        <div className="text-xs text-gray-600 space-y-px">
          {personalInfo.email && <div>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.location && <div>{personalInfo.location}</div>}
          {personalInfo.website && <div>{personalInfo.website}</div>}
        </div>
      </div>

      {activeCoverLetter.date && (
        <div className="mb-6 text-xs">
          {formatLocalDate(activeCoverLetter.date)}
        </div>
      )}

      <div className="mb-6 space-y-px text-xs">
        {activeCoverLetter.recipientName && <div>{activeCoverLetter.recipientName}</div>}
        {activeCoverLetter.company && <div>{activeCoverLetter.company}</div>}
      </div>

      {activeCoverLetter.salutation && (
        <div className="mb-4 text-xs">{activeCoverLetter.salutation}</div>
      )}

      <div className={styles.lineHeight}>
        {activeCoverLetter.bodyParagraphs &&
          activeCoverLetter.bodyParagraphs.map(
            (para, idx) =>
              para.text && (
                <div key={idx} className={styles.paragraph}>
                  {para.text}
                </div>
              )
          )}
      </div>

      {activeCoverLetter.closing && (
        <div className="mt-6 text-xs">{activeCoverLetter.closing}</div>
      )}

      {activeCoverLetter.signature && (
        <div className="mt-4 text-xs">
          <div className="mb-12" />
          <div>{activeCoverLetter.signature}</div>
        </div>
      )}
    </div>
  );
}
